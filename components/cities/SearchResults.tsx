'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ProgressIndicator } from './ProgressIndicator';
import { ResultsTable } from './ResultsTable';
import { RefreshCw } from 'lucide-react';

interface SearchResultsProps {
  jobId: string;
}

export function SearchResults({ jobId }: SearchResultsProps) {
  const [status, setStatus] = useState<any>(null);
  const [results, setResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      const response = await fetch(`/api/cities/search/${jobId}/status`);
      if (!response.ok) throw new Error('Failed to fetch status');
      
      const data = await response.json();
      setStatus(data);
      
      // If job is complete, fetch results
      if (data.state === 'done' && !results) {
        fetchResults();
      }
    } catch (err) {
      setError('Failed to load search status');
      console.error(err);
    }
  };

  const fetchResults = async () => {
    try {
      const response = await fetch(`/api/cities/search/${jobId}/results`);
      if (!response.ok) throw new Error('Failed to fetch results');
      
      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError('Failed to load search results');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    
    // Poll for status updates every 2 seconds while job is running
    const interval = setInterval(() => {
      if (status?.state === 'running' || status?.state === 'queued') {
        fetchStatus();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [jobId, status?.state]);

  if (error) {
    return (
      <div className="p-6 text-center">
        <div className="text-red-600 mb-4">{error}</div>
        <Button onClick={() => window.location.reload()} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

  if (isLoading || !status) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Search Progress
        </h3>
        <ProgressIndicator status={status} />
      </div>

      {status.state === 'done' && results && (
        <div className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-900">
                {results.summary.total_listings}
              </div>
              <div className="text-sm text-blue-700">Properties Found</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-900">
                {results.summary.avg_score.toFixed(2)}
              </div>
              <div className="text-sm text-green-700">Average Score</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-900">
                {results.summary.cities_processed}
              </div>
              <div className="text-sm text-purple-700">Cities Processed</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-orange-900">
                {results.listings.filter((l: any) => l.listing_scores?.[0]?.total > 0.7).length}
              </div>
              <div className="text-sm text-orange-700">High Score (>0.7)</div>
            </div>
          </div>

          {/* Results Table */}
          <ResultsTable listings={results.listings} jobId={jobId} />
        </div>
      )}

      {status.state === 'error' && (
        <div className="text-center py-8">
          <div className="text-red-600 text-lg font-medium mb-2">
            Search Failed
          </div>
          <p className="text-gray-600 mb-4">
            There was an error processing your search. Please try again.
          </p>
          {status.errors && status.errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
              <ul className="text-sm text-red-700 text-left">
                {status.errors.map((error: string, index: number) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}
          <Button onClick={() => window.location.reload()} variant="outline">
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}