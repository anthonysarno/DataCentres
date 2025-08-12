'use client';

import { CheckCircle, Clock, AlertCircle, Loader2 } from 'lucide-react';

interface ProgressIndicatorProps {
  status: {
    state: 'queued' | 'running' | 'done' | 'error';
    progress: {
      cities_done: number;
      total: number;
    };
    errors?: string[];
  };
}

export function ProgressIndicator({ status }: ProgressIndicatorProps) {
  const { state, progress } = status;
  const percentage = progress.total > 0 ? (progress.cities_done / progress.total) * 100 : 0;

  const getStatusIcon = () => {
    switch (state) {
      case 'queued':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'running':
        return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />;
      case 'done':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusText = () => {
    switch (state) {
      case 'queued':
        return 'Search queued...';
      case 'running':
        return `Processing cities (${progress.cities_done}/${progress.total})`;
      case 'done':
        return 'Search completed successfully';
      case 'error':
        return 'Search failed';
      default:
        return 'Unknown status';
    }
  };

  const getStatusColor = () => {
    switch (state) {
      case 'queued':
        return 'text-yellow-700';
      case 'running':
        return 'text-blue-700';
      case 'done':
        return 'text-green-700';
      case 'error':
        return 'text-red-700';
      default:
        return 'text-gray-700';
    }
  };

  return (
    <div className="space-y-3">
      {/* Status Header */}
      <div className="flex items-center gap-2">
        {getStatusIcon()}
        <span className={`font-medium ${getStatusColor()}`}>
          {getStatusText()}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-300 ${
            state === 'done'
              ? 'bg-green-500'
              : state === 'error'
              ? 'bg-red-500'
              : state === 'running'
              ? 'bg-blue-500'
              : 'bg-yellow-500'
          }`}
          style={{ width: `${Math.max(percentage, state === 'queued' ? 10 : 0)}%` }}
        />
      </div>

      {/* Progress Text */}
      <div className="flex justify-between text-sm text-gray-600">
        <span>
          {progress.cities_done} of {progress.total} cities processed
        </span>
        <span>{Math.round(percentage)}%</span>
      </div>

      {/* Errors */}
      {status.errors && status.errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3">
          <div className="text-sm font-medium text-red-800 mb-1">
            Errors encountered:
          </div>
          <ul className="text-sm text-red-700 space-y-1">
            {status.errors.map((error, index) => (
              <li key={index} className="list-disc list-inside">
                {error}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}