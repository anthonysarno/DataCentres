# Project Vision Document

## 1. Project Overview
**Project Name:** Property Search & Scoring Platform
**Type:** B2B SaaS for Data Centre Site Selection
**Target Audience:** Data centre developers, real estate investors, infrastructure teams

## 2. Core Problem Statement
Finding suitable properties for data centre development requires:
- Manual searching across multiple property portals
- Complex infrastructure proximity analysis (fibre, substations)
- Time-consuming capacity and planning checks
- No standardized scoring for site suitability

## 3. Solution Overview
Automated multi-city property search with infrastructure scoring:
- Batch search across cities with unified portal ingestion
- Automatic enrichment with fibre/power proximity calculations
- Transparent scoring algorithm with customizable weights
- One-click outreach to agents and DNOs

## 4. Key Features (MVP)
1. **City Batch Search:** Input multiple cities, fetch from Rightmove/EG
2. **Infrastructure Enrichment:** Calculate road distances to fibre/substations
3. **Suitability Scoring:** Weighted scoring with factor breakdown
4. **Multi-View Dashboard:** Per-city and combined leaderboards
5. **Export & Outreach:** CSV export, one-click agent/DNO emails

## 5. User Journey (J4 - City Batch Search)
1. User enters/uploads list of cities (CSV or free-text)
2. System geocodes cities to search areas
3. Fetches listings from property portals with deduplication
4. Enriches each listing with infrastructure distances
5. Calculates suitability scores with transparency
6. User views city tabs + combined rankings
7. Exports results or initiates agent outreach

## 6. Technical Requirements
- **Authentication:** Supabase Auth (email/password)
- **Database:** PostgreSQL with PostGIS for spatial queries
- **External APIs:** Rightmove, EG, OpenCage (geocoding), OSRM (routing)
- **File Processing:** CSV/XLSX import and export
- **Background Jobs:** Queue system for enrichment pipeline
- **Email:** Transactional emails for agent/DNO outreach

## 7. UI/UX Principles
- **Design Style:** Professional, data-driven, clean
- **Views:** Map view with layers + Cities tab with tables
- **Key Components:** Data tables, progress indicators, score breakdowns
- **Responsive:** Desktop-first but mobile-friendly

## 8. Success Metrics
- Properties analyzed per search
- Time saved vs manual search (target: 90% reduction)
- Successful agent connections
- Properties shortlisted to site visits ratio

## 9. Phase 1 Goals (P0 - Core MVP)
- [x] City input UI with CSV import
- [ ] Rightmove adapter implementation
- [ ] Geocoding and enrichment pipeline
- [ ] Scoring module with weights UI
- [ ] City dashboards and export
- [ ] Agent email outreach

## 10. Future Enhancements (P1)
- Saved searches with scheduled re-runs
- Planning permission auto-analysis
- DNO capacity API integration
- Additional property portals
- ML-based scoring optimization
- Site visit scheduling

## Data Model

### CitySearch
- id, name, geography (Polygon/Point)
- country, created_at, params (jsonb)

### PropertyListing  
- id, source, source_id, url, address
- point, citysearch_id, price_gbp
- plot_area_sqm, building_area_sqm
- agent_email, raw (jsonb)
- first_seen_at, last_seen_at

### ListingScore
- id, listing_id, total
- factors (jsonb), weights (jsonb)
- calculated_at

## Scoring Algorithm (v1)
```
score = w1*norm(road_to_fibre) +
        w2*norm(road_to_substation) +
        w3*capacity_fit +
        w4*plot_area_fit +
        w5*price_fit +
        w6*planning_score
```

---
**Remember:** This system automates 90% of site selection research work.