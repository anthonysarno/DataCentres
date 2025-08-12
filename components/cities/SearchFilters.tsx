'use client';

import { useState } from 'react';
import type { CreateCitySearchInput } from '@/lib/validations/api';

interface SearchFiltersProps {
  filters: CreateCitySearchInput['filters'];
  onChange: (filters: CreateCitySearchInput['filters']) => void;
}

export function SearchFilters({ filters = {}, onChange }: SearchFiltersProps) {
  const updateFilter = (key: string, value: number | undefined) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  const formatNumber = (value: number | undefined): string => {
    return value ? value.toString() : '';
  };

  const parseNumber = (value: string): number | undefined => {
    const num = parseFloat(value);
    return isNaN(num) ? undefined : num;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Price Range */}
      <div className="space-y-3">
        <h3 className="font-medium text-gray-900">Price Range (£)</h3>
        <div className="space-y-2">
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Minimum Price
            </label>
            <input
              type="number"
              value={formatNumber(filters.price_min)}
              onChange={(e) => updateFilter('price_min', parseNumber(e.target.value))}
              placeholder="500,000"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Maximum Price
            </label>
            <input
              type="number"
              value={formatNumber(filters.price_max)}
              onChange={(e) => updateFilter('price_max', parseNumber(e.target.value))}
              placeholder="5,000,000"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Plot Size */}
      <div className="space-y-3">
        <h3 className="font-medium text-gray-900">Plot Area (m²)</h3>
        <div className="space-y-2">
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Minimum Area
            </label>
            <input
              type="number"
              value={formatNumber(filters.plot_min)}
              onChange={(e) => updateFilter('plot_min', parseNumber(e.target.value))}
              placeholder="5,000"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Building Size */}
      <div className="space-y-3">
        <h3 className="font-medium text-gray-900">Building Area (m²)</h3>
        <div className="space-y-2">
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Minimum Area
            </label>
            <input
              type="number"
              value={formatNumber(filters.building_min)}
              onChange={(e) => updateFilter('building_min', parseNumber(e.target.value))}
              placeholder="1,000"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Search Radius */}
      <div className="space-y-3">
        <h3 className="font-medium text-gray-900">Search Radius</h3>
        <div>
          <label className="block text-xs text-gray-600 mb-1">
            Radius (km)
          </label>
          <input
            type="number"
            value={formatNumber(filters.radius_km)}
            onChange={(e) => updateFilter('radius_km', parseNumber(e.target.value))}
            placeholder="25"
            min="1"
            max="100"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Default: 25km from city center
          </p>
        </div>
      </div>
    </div>
  );
}