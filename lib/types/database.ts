// Database types following the specification

export type PropertySource = 'rightmove' | 'eg' | 'propertylink' | 'other';

export type JobStatus = 'queued' | 'running' | 'done' | 'error';

export interface CitySearch {
  id: string;
  name: string;
  geography?: {
    type: 'Point' | 'Polygon';
    coordinates: number[] | number[][];
  };
  country: string;
  created_at: Date;
  params?: {
    price_min?: number;
    price_max?: number;
    plot_min?: number;
    building_min?: number;
    radius_km?: number;
    filters?: Record<string, any>;
  };
  status: JobStatus;
  progress?: {
    cities_done: number;
    total: number;
  };
  errors?: string[];
}

export interface PropertyListing {
  id: string;
  source: PropertySource;
  source_id: string;
  url: string;
  address: string;
  point?: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  citysearch_id: string;
  price_gbp?: number;
  plot_area_sqm?: number;
  building_area_sqm?: number;
  agent_email?: string;
  agent_phone?: string;
  raw: Record<string, any>;
  first_seen_at: Date;
  last_seen_at: Date;
  
  // Enrichment fields
  road_m_to_fibre?: number;
  road_m_to_substation?: number;
  nearest_fibre_id?: string;
  nearest_substation_id?: string;
  substation_capacity_mva?: number;
  cost_to_fibre_gbp?: number;
  planning_score?: number;
}

export interface ListingScore {
  id: string;
  listing_id: string;
  total: number;
  factors: {
    fibre_proximity: number;
    power_proximity: number;
    capacity_fit: number;
    plot_area_fit: number;
    price_fit: number;
    planning_score: number;
  };
  weights: {
    fibre_proximity: number;
    power_proximity: number;
    capacity_fit: number;
    plot_area_fit: number;
    price_fit: number;
    planning_score: number;
  };
  calculated_at: Date;
}

export interface FibreSegment {
  id: string;
  geometry: {
    type: 'LineString';
    coordinates: number[][];
  };
  provider?: string;
  capacity_gbps?: number;
  created_at: Date;
}

export interface Substation {
  id: string;
  name: string;
  point: {
    type: 'Point';
    coordinates: [number, number];
  };
  voltage_kv?: number;
  capacity_mva?: number;
  available_mva?: number;
  dno_region?: string;
  created_at: Date;
}

// API Request/Response types
export interface CreateCitySearchRequest {
  cities: string[];
  filters?: {
    price_min?: number;
    price_max?: number;
    plot_min?: number;
    building_min?: number;
    radius_km?: number;
    [key: string]: any;
  };
}

export interface CitySearchStatusResponse {
  state: JobStatus;
  progress: {
    cities_done: number;
    total: number;
  };
  errors?: string[];
}

export interface CitySearchResultsResponse {
  listings: PropertyListing[];
  scores: ListingScore[];
  summary: {
    total_listings: number;
    avg_score: number;
    top_factors: string[];
    cities_processed: number;
  };
}

export interface ScoreRequest {
  listing_ids: string[];
  weights?: Partial<ListingScore['weights']>;
}

export interface EmailAgentRequest {
  listing_id: string;
  message?: string;
  sender_name: string;
  sender_email: string;
  sender_phone?: string;
}

export interface EmailDNORequest {
  listing_id: string;
  capacity_required_mva: number;
  timeline: string;
  sender_name: string;
  sender_company: string;
  sender_email: string;
}