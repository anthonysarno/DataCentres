-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Enum types
CREATE TYPE property_source AS ENUM ('rightmove', 'eg', 'propertylink', 'other');
CREATE TYPE job_status AS ENUM ('queued', 'running', 'done', 'error');

-- City searches table
CREATE TABLE city_searches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    geography GEOGRAPHY,
    country TEXT NOT NULL DEFAULT 'UK',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    params JSONB,
    status job_status DEFAULT 'queued',
    progress JSONB,
    errors TEXT[],
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Property listings table
CREATE TABLE property_listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source property_source NOT NULL,
    source_id TEXT NOT NULL,
    url TEXT NOT NULL,
    address TEXT NOT NULL,
    point GEOGRAPHY(POINT),
    citysearch_id UUID REFERENCES city_searches(id) ON DELETE CASCADE,
    price_gbp DECIMAL(12,2),
    plot_area_sqm DECIMAL(10,2),
    building_area_sqm DECIMAL(10,2),
    agent_email TEXT,
    agent_phone TEXT,
    raw JSONB NOT NULL DEFAULT '{}',
    first_seen_at TIMESTAMPTZ DEFAULT NOW(),
    last_seen_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Enrichment fields
    road_m_to_fibre INTEGER,
    road_m_to_substation INTEGER,
    nearest_fibre_id UUID,
    nearest_substation_id UUID,
    substation_capacity_mva DECIMAL(8,2),
    cost_to_fibre_gbp DECIMAL(10,2),
    planning_score DECIMAL(3,2),
    
    -- Unique constraint to prevent duplicates
    UNIQUE(source, source_id)
);

-- Listing scores table
CREATE TABLE listing_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID REFERENCES property_listings(id) ON DELETE CASCADE,
    total DECIMAL(5,2) NOT NULL,
    factors JSONB NOT NULL,
    weights JSONB NOT NULL,
    calculated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Latest score per listing
    UNIQUE(listing_id)
);

-- Fibre segments table
CREATE TABLE fibre_segments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    geometry GEOGRAPHY(LINESTRING) NOT NULL,
    provider TEXT,
    capacity_gbps INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Substations table
CREATE TABLE substations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    point GEOGRAPHY(POINT) NOT NULL,
    voltage_kv DECIMAL(6,2),
    capacity_mva DECIMAL(8,2),
    available_mva DECIMAL(8,2),
    dno_region TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Saved searches table (for future)
CREATE TABLE saved_searches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    params JSONB NOT NULL,
    schedule TEXT, -- cron expression
    last_run TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_property_listings_citysearch ON property_listings(citysearch_id);
CREATE INDEX idx_property_listings_source ON property_listings(source, source_id);
CREATE INDEX idx_property_listings_point ON property_listings USING GIST(point);
CREATE INDEX idx_property_listings_price ON property_listings(price_gbp);
CREATE INDEX idx_listing_scores_listing ON listing_scores(listing_id);
CREATE INDEX idx_listing_scores_total ON listing_scores(total DESC);
CREATE INDEX idx_fibre_segments_geometry ON fibre_segments USING GIST(geometry);
CREATE INDEX idx_substations_point ON substations USING GIST(point);
CREATE INDEX idx_city_searches_status ON city_searches(status);
CREATE INDEX idx_city_searches_user ON city_searches(user_id);

-- Row Level Security (RLS)
ALTER TABLE city_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE listing_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY;

-- Policies for city_searches
CREATE POLICY "Users can view own searches" ON city_searches
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own searches" ON city_searches
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own searches" ON city_searches
    FOR UPDATE USING (auth.uid() = user_id);

-- Policies for property_listings (tied to city search ownership)
CREATE POLICY "Users can view listings from own searches" ON property_listings
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM city_searches 
            WHERE city_searches.id = property_listings.citysearch_id 
            AND city_searches.user_id = auth.uid()
        )
    );

-- Policies for listing_scores (tied to listing ownership)
CREATE POLICY "Users can view scores for own listings" ON listing_scores
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM property_listings
            JOIN city_searches ON city_searches.id = property_listings.citysearch_id
            WHERE property_listings.id = listing_scores.listing_id
            AND city_searches.user_id = auth.uid()
        )
    );

-- Policies for saved_searches
CREATE POLICY "Users can manage own saved searches" ON saved_searches
    FOR ALL USING (auth.uid() = user_id);

-- Functions
CREATE OR REPLACE FUNCTION find_nearest_fibre(
    listing_point GEOGRAPHY,
    max_distance_m INTEGER DEFAULT 10000
)
RETURNS TABLE (
    fibre_id UUID,
    distance_m DOUBLE PRECISION
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        id AS fibre_id,
        ST_Distance(geometry, listing_point) AS distance_m
    FROM fibre_segments
    WHERE ST_DWithin(geometry, listing_point, max_distance_m)
    ORDER BY ST_Distance(geometry, listing_point)
    LIMIT 50;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION find_nearest_substations(
    listing_point GEOGRAPHY,
    max_distance_m INTEGER DEFAULT 10000
)
RETURNS TABLE (
    substation_id UUID,
    distance_m DOUBLE PRECISION,
    capacity_mva DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        id AS substation_id,
        ST_Distance(point, listing_point) AS distance_m,
        substations.available_mva
    FROM substations
    WHERE ST_DWithin(point, listing_point, max_distance_m)
    ORDER BY ST_Distance(point, listing_point)
    LIMIT 50;
END;
$$ LANGUAGE plpgsql;