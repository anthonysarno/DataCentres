// Mock Rightmove adapter for development
// In production, this would connect to actual Rightmove APIs

import type { PropertyListing } from '@/lib/types/database';

export interface RightmoveSearchParams {
  location: string;
  bbox?: [number, number, number, number]; // [west, south, east, north]
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  radius?: number; // km
}

export interface RightmoveProperty {
  id: string;
  address: string;
  price?: number;
  currency: string;
  propertyType: string;
  bedrooms?: number;
  bathrooms?: number;
  description: string;
  images: string[];
  agent: {
    name: string;
    telephone: string;
    email?: string;
  };
  location: {
    latitude: number;
    longitude: number;
  };
  features: string[];
  plotSize?: number;
  floorArea?: number;
  url: string;
  dateAdded: string;
}

// Mock property data for development
const mockProperties: Record<string, RightmoveProperty[]> = {
  bristol: [
    {
      id: 'rm_bristol_001',
      address: 'Avonmouth Industrial Estate, Bristol, BS11 9YA',
      price: 1250000,
      currency: 'GBP',
      propertyType: 'Industrial',
      description: 'Large industrial unit with excellent transport links and power infrastructure nearby.',
      images: [],
      agent: {
        name: 'Bristol Commercial',
        telephone: '0117 123 4567',
        email: 'sales@bristolcommercial.co.uk'
      },
      location: {
        latitude: 51.5131,
        longitude: -2.6836
      },
      features: ['High Ceilings', '3-Phase Power', 'Loading Bay', 'Parking'],
      plotSize: 15000,
      floorArea: 8000,
      url: 'https://rightmove.co.uk/properties/bristol-001',
      dateAdded: '2025-01-10'
    },
    {
      id: 'rm_bristol_002',
      address: 'Severnside Trading Estate, Bristol, BS35 4BL',
      price: 2100000,
      currency: 'GBP',
      propertyType: 'Warehouse',
      description: 'Modern warehouse facility with excellent fibre connectivity.',
      images: [],
      agent: {
        name: 'Severnside Properties',
        telephone: '0117 987 6543',
        email: 'info@severnside.co.uk'
      },
      location: {
        latitude: 51.6089,
        longitude: -2.5234
      },
      features: ['Modern Build', 'Fibre Ready', 'Security', 'Office Space'],
      plotSize: 25000,
      floorArea: 12000,
      url: 'https://rightmove.co.uk/properties/bristol-002',
      dateAdded: '2025-01-08'
    }
  ],
  manchester: [
    {
      id: 'rm_manchester_001',
      address: 'Trafford Park Industrial Estate, Manchester, M17 1HZ',
      price: 1800000,
      currency: 'GBP',
      propertyType: 'Industrial',
      description: 'Prime industrial location with excellent power infrastructure.',
      images: [],
      agent: {
        name: 'Manchester Industrial',
        telephone: '0161 234 5678',
        email: 'sales@mancindustrial.co.uk'
      },
      location: {
        latitude: 53.4675,
        longitude: -2.3140
      },
      features: ['Heavy Power', 'Rail Access', 'Secure Site', 'Expansion Potential'],
      plotSize: 20000,
      floorArea: 10000,
      url: 'https://rightmove.co.uk/properties/manchester-001',
      dateAdded: '2025-01-12'
    }
  ],
  birmingham: [
    {
      id: 'rm_birmingham_001',
      address: 'Castle Vale Industrial Park, Birmingham, B35 7AG',
      price: 1650000,
      currency: 'GBP',
      propertyType: 'Industrial',
      description: 'Strategic location with good transport links and utility access.',
      images: [],
      agent: {
        name: 'Midlands Commercial',
        telephone: '0121 456 7890',
        email: 'enquiries@midlandscommercial.co.uk'
      },
      location: {
        latitude: 52.5225,
        longitude: -1.7818
      },
      features: ['Central Location', 'Good Access', 'Utilities Available', 'Development Opportunity'],
      plotSize: 18000,
      floorArea: 9500,
      url: 'https://rightmove.co.uk/properties/birmingham-001',
      dateAdded: '2025-01-09'
    }
  ]
};

// Convert Rightmove property to our internal format
function convertRightmoveProperty(
  property: RightmoveProperty,
  citySearchId: string
): Omit<PropertyListing, 'id' | 'first_seen_at' | 'last_seen_at'> {
  return {
    source: 'rightmove',
    source_id: property.id,
    url: property.url,
    address: property.address,
    point: {
      type: 'Point',
      coordinates: [property.location.longitude, property.location.latitude]
    },
    citysearch_id: citySearchId,
    price_gbp: property.price,
    plot_area_sqm: property.plotSize,
    building_area_sqm: property.floorArea,
    agent_email: property.agent.email,
    agent_phone: property.agent.telephone,
    raw: property,
    
    // Enrichment fields will be populated later
    road_m_to_fibre: undefined,
    road_m_to_substation: undefined,
    nearest_fibre_id: undefined,
    nearest_substation_id: undefined,
    substation_capacity_mva: undefined,
    cost_to_fibre_gbp: undefined,
    planning_score: undefined,
  };
}

export class RightmoveAdapter {
  private static instance: RightmoveAdapter;
  
  public static getInstance(): RightmoveAdapter {
    if (!RightmoveAdapter.instance) {
      RightmoveAdapter.instance = new RightmoveAdapter();
    }
    return RightmoveAdapter.instance;
  }

  async searchProperties(params: RightmoveSearchParams): Promise<PropertyListing[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

    const locationKey = params.location.toLowerCase().replace(/\s+/g, '');
    const properties = mockProperties[locationKey] || [];

    // Apply basic filtering
    let filteredProperties = properties;

    if (params.minPrice) {
      filteredProperties = filteredProperties.filter(p => 
        p.price && p.price >= params.minPrice!
      );
    }

    if (params.maxPrice) {
      filteredProperties = filteredProperties.filter(p => 
        p.price && p.price <= params.maxPrice!
      );
    }

    if (params.minArea) {
      filteredProperties = filteredProperties.filter(p => 
        p.plotSize && p.plotSize >= params.minArea!
      );
    }

    // Generate some additional mock properties if needed
    if (filteredProperties.length < 5) {
      const additionalProps = this.generateMockProperties(params.location, 5 - filteredProperties.length);
      filteredProperties = [...filteredProperties, ...additionalProps];
    }

    return filteredProperties.map(prop => 
      convertRightmoveProperty(prop, 'temp-city-search-id')
    );
  }

  private generateMockProperties(location: string, count: number): RightmoveProperty[] {
    const properties: RightmoveProperty[] = [];
    const baseCoords = this.getCityCoordinates(location);

    for (let i = 0; i < count; i++) {
      const id = `rm_${location.toLowerCase()}_gen_${i + 1}`;
      const price = 800000 + Math.random() * 2000000;
      const plotSize = 5000 + Math.random() * 20000;
      const floorArea = plotSize * (0.3 + Math.random() * 0.4);

      // Add some random offset to coordinates
      const lat = baseCoords.lat + (Math.random() - 0.5) * 0.1;
      const lng = baseCoords.lng + (Math.random() - 0.5) * 0.1;

      properties.push({
        id,
        address: `${this.generateAddress(location, i + 1)}`,
        price: Math.round(price),
        currency: 'GBP',
        propertyType: ['Industrial', 'Warehouse', 'Commercial'][Math.floor(Math.random() * 3)],
        description: this.generateDescription(),
        images: [],
        agent: {
          name: `${location} Commercial Properties`,
          telephone: this.generatePhoneNumber(),
          email: `sales@${location.toLowerCase()}commercial.co.uk`
        },
        location: {
          latitude: lat,
          longitude: lng
        },
        features: this.generateFeatures(),
        plotSize: Math.round(plotSize),
        floorArea: Math.round(floorArea),
        url: `https://rightmove.co.uk/properties/${id}`,
        dateAdded: this.generateRecentDate()
      });
    }

    return properties;
  }

  private getCityCoordinates(city: string): { lat: number; lng: number } {
    const coords: Record<string, { lat: number; lng: number }> = {
      bristol: { lat: 51.4545, lng: -2.5879 },
      manchester: { lat: 53.4808, lng: -2.2426 },
      birmingham: { lat: 52.4862, lng: -1.8904 },
      london: { lat: 51.5074, lng: -0.1278 },
      leeds: { lat: 53.8008, lng: -1.5491 },
      liverpool: { lat: 53.4084, lng: -2.9916 },
      glasgow: { lat: 55.8642, lng: -4.2518 },
      edinburgh: { lat: 55.9533, lng: -3.1883 },
    };

    return coords[city.toLowerCase()] || { lat: 51.5074, lng: -0.1278 };
  }

  private generateAddress(city: string, index: number): string {
    const streetNames = ['Industrial Way', 'Commercial Road', 'Business Park', 'Trading Estate', 'Enterprise Zone'];
    const areas = ['North', 'South', 'East', 'West', 'Central'];
    
    const street = streetNames[Math.floor(Math.random() * streetNames.length)];
    const area = areas[Math.floor(Math.random() * areas.length)];
    const number = Math.floor(Math.random() * 100) + 1;
    
    return `${number} ${area} ${street}, ${city}, UK`;
  }

  private generateDescription(): string {
    const descriptions = [
      'Prime industrial facility with excellent transport links and modern amenities.',
      'Strategic location offering good access to major transport routes and utilities.',
      'Modern warehouse space with high-spec infrastructure and expansion potential.',
      'Well-positioned commercial property with strong utility connections.',
      'Exceptional industrial opportunity in established business location.'
    ];
    
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  }

  private generateFeatures(): string[] {
    const allFeatures = [
      'High Ceilings', '3-Phase Power', 'Loading Bay', 'Parking', 'Security',
      'Fibre Ready', 'Modern Build', 'Office Space', 'Rail Access', 'Secure Site',
      'Expansion Potential', 'Good Access', 'Central Location', 'Development Opportunity'
    ];
    
    const numFeatures = 3 + Math.floor(Math.random() * 4);
    const features: string[] = [];
    
    while (features.length < numFeatures) {
      const feature = allFeatures[Math.floor(Math.random() * allFeatures.length)];
      if (!features.includes(feature)) {
        features.push(feature);
      }
    }
    
    return features;
  }

  private generatePhoneNumber(): string {
    const area = ['0117', '0161', '0121', '0113', '0151'][Math.floor(Math.random() * 5)];
    const number = Math.floor(Math.random() * 9000000) + 1000000;
    return `${area} ${number.toString().slice(0, 3)} ${number.toString().slice(3)}`;
  }

  private generateRecentDate(): string {
    const days = Math.floor(Math.random() * 30);
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString().split('T')[0];
  }
}

export const rightmoveAdapter = RightmoveAdapter.getInstance();