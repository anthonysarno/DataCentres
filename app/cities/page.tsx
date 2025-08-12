import { CitySearchInterface } from '@/components/cities/CitySearchInterface';

export default function CitiesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            City Property Search
          </h1>
          <p className="text-lg text-gray-600">
            Search for suitable properties across multiple cities with automatic infrastructure scoring
          </p>
        </div>
        
        <CitySearchInterface />
      </div>
    </div>
  );
}