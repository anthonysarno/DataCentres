'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CityInput } from './CityInput';
import { SearchFilters } from './SearchFilters';
import { SearchResults } from './SearchResults';
import type { CreateCitySearchInput } from '@/lib/validations/api';

export function CitySearchInterface() {
  const [cities, setCities] = useState<string[]>([]);
  const [filters, setFilters] = useState<CreateCitySearchInput['filters']>({});
  const [jobId, setJobId] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (cities.length === 0) return;

    setIsSearching(true);
    try {
      const response = await fetch('/api/cities/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cities,
          filters,
        }),
      });

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      setJobId(data.job_id);
    } catch (error) {
      console.error('Search error:', error);
      // TODO: Add proper error handling UI
    } finally {
      setIsSearching(false);
    }
  };

  const handleReset = () => {
    setCities([]);
    setFilters({});
    setJobId(null);
  };

  return (
    <div className="space-y-8">
      {/* City Input Section */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Select Cities
        </h2>
        <CityInput cities={cities} onChange={setCities} />
      </div>

      {/* Filters Section */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Search Filters
        </h2>
        <SearchFilters filters={filters} onChange={setFilters} />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button
          onClick={handleSearch}
          loading={isSearching}
          disabled={cities.length === 0}
          className="flex-1 sm:flex-none"
        >
          {isSearching ? 'Searching...' : 'Start Search'}
        </Button>
        
        {(cities.length > 0 || jobId) && (
          <Button
            variant="outline"
            onClick={handleReset}
            disabled={isSearching}
          >
            Reset
          </Button>
        )}
      </div>

      {/* Results Section */}
      {jobId && (
        <div className="bg-white rounded-lg shadow-sm border">
          <SearchResults jobId={jobId} />
        </div>
      )}
    </div>
  );
}