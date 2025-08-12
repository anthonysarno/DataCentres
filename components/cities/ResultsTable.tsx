'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  ExternalLink, 
  Mail, 
  Download, 
  Star,
  MapPin,
  Zap,
  Wifi,
  Building
} from 'lucide-react';

interface ResultsTableProps {
  listings: any[];
  jobId: string;
}

export function ResultsTable({ listings, jobId }: ResultsTableProps) {
  const [selectedListings, setSelectedListings] = useState<string[]>([]);
  const [exportingCsv, setExportingCsv] = useState(false);

  const toggleSelection = (listingId: string) => {
    setSelectedListings(prev =>
      prev.includes(listingId)
        ? prev.filter(id => id !== listingId)
        : [...prev, listingId]
    );
  };

  const selectAll = () => {
    if (selectedListings.length === listings.length) {
      setSelectedListings([]);
    } else {
      setSelectedListings(listings.map(l => l.id));
    }
  };

  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      // TODO: Implement CSV export
      console.log('Exporting listings:', selectedListings.length ? selectedListings : listings.map(l => l.id));
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setExportingCsv(false);
    }
  };

  const handleEmailAgent = async (listingId: string) => {
    // TODO: Implement agent email
    console.log('Email agent for listing:', listingId);
  };

  const formatPrice = (price?: number) => {
    if (!price) return 'POA';
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatArea = (area?: number) => {
    if (!area) return '-';
    return new Intl.NumberFormat('en-GB').format(area) + ' m²';
  };

  const formatDistance = (distance?: number) => {
    if (!distance) return '-';
    if (distance < 1000) return `${distance}m`;
    return `${(distance / 1000).toFixed(1)}km`;
  };

  const getScoreColor = (score?: number) => {
    if (!score) return 'text-gray-400';
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadge = (score?: number) => {
    if (!score) return 'No Score';
    if (score >= 0.8) return 'Excellent';
    if (score >= 0.6) return 'Good';
    if (score >= 0.4) return 'Fair';
    return 'Poor';
  };

  if (listings.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No properties found matching your criteria.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Table Controls */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={selectedListings.length === listings.length}
              onChange={selectAll}
              className="rounded border-gray-300"
            />
            <span className="text-sm text-gray-600">
              Select All ({selectedListings.length} selected)
            </span>
          </label>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleExportCsv}
            loading={exportingCsv}
            disabled={listings.length === 0}
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Results Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="border border-gray-200 px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedListings.length === listings.length}
                  onChange={selectAll}
                  className="rounded border-gray-300"
                />
              </th>
              <th className="border border-gray-200 px-4 py-3 text-left">Property</th>
              <th className="border border-gray-200 px-4 py-3 text-left">Score</th>
              <th className="border border-gray-200 px-4 py-3 text-left">Price</th>
              <th className="border border-gray-200 px-4 py-3 text-left">Plot Area</th>
              <th className="border border-gray-200 px-4 py-3 text-left">Building</th>
              <th className="border border-gray-200 px-4 py-3 text-left">Fibre</th>
              <th className="border border-gray-200 px-4 py-3 text-left">Power</th>
              <th className="border border-gray-200 px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((listing) => {
              const score = listing.listing_scores?.[0];
              return (
                <tr key={listing.id} className="hover:bg-gray-50">
                  <td className="border border-gray-200 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedListings.includes(listing.id)}
                      onChange={() => toggleSelection(listing.id)}
                      className="rounded border-gray-300"
                    />
                  </td>
                  
                  <td className="border border-gray-200 px-4 py-3">
                    <div className="space-y-1">
                      <div className="font-medium text-gray-900 line-clamp-2">
                        {listing.address}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span className="capitalize">{listing.source}</span>
                        {listing.url && (
                          <a
                            href={listing.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    <div className="space-y-1">
                      <div className={`font-bold ${getScoreColor(score?.total)}`}>
                        {score?.total ? score.total.toFixed(2) : '-'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {getScoreBadge(score?.total)}
                      </div>
                    </div>
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    <div className="font-medium">
                      {formatPrice(listing.price_gbp)}
                    </div>
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Building className="h-4 w-4 text-gray-400" />
                      {formatArea(listing.plot_area_sqm)}
                    </div>
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    {formatArea(listing.building_area_sqm)}
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Wifi className="h-4 w-4 text-gray-400" />
                      <span className={listing.road_m_to_fibre && listing.road_m_to_fibre < 1000 ? 'text-green-600 font-medium' : ''}>
                        {formatDistance(listing.road_m_to_fibre)}
                      </span>
                    </div>
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1">
                        <Zap className="h-4 w-4 text-gray-400" />
                        <span className={listing.road_m_to_substation && listing.road_m_to_substation < 2000 ? 'text-green-600 font-medium' : ''}>
                          {formatDistance(listing.road_m_to_substation)}
                        </span>
                      </div>
                      {listing.substation_capacity_mva && (
                        <div className="text-xs text-gray-500">
                          {listing.substation_capacity_mva} MVA
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="border border-gray-200 px-4 py-3">
                    <div className="flex gap-1">
                      {listing.agent_email && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEmailAgent(listing.id)}
                          title="Email Agent"
                        >
                          <Mail className="h-3 w-3" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        title="View on Map"
                      >
                        <MapPin className="h-3 w-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}