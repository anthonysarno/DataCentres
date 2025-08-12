'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, X, Plus } from 'lucide-react';
import Papa from 'papaparse';

interface CityInputProps {
  cities: string[];
  onChange: (cities: string[]) => void;
}

export function CityInput({ cities, onChange }: CityInputProps) {
  const [textInput, setTextInput] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addCitiesFromText = () => {
    if (!textInput.trim()) return;

    const newCities = textInput
      .split(/[,\n]/)
      .map(city => city.trim())
      .filter(city => city.length > 0)
      .filter(city => !cities.includes(city));

    onChange([...cities, ...newCities]);
    setTextInput('');
  };

  const removeCityByIndex = (index: number) => {
    const newCities = cities.filter((_, i) => i !== index);
    onChange(newCities);
  };

  const handleFileUpload = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      alert('Please upload a CSV file');
      return;
    }

    Papa.parse(file, {
      header: true,
      complete: (results) => {
        // Look for common city column names
        const possibleCityColumns = ['city', 'cities', 'name', 'location'];
        const headers = Object.keys(results.data[0] || {});
        const cityColumn = possibleCityColumns.find(col => 
          headers.some(h => h.toLowerCase().includes(col))
        ) || headers[0];

        if (!cityColumn) {
          alert('Could not find city column in CSV');
          return;
        }

        const csvCities = results.data
          .map((row: any) => row[cityColumn])
          .filter((city: string) => city && city.trim())
          .map((city: string) => city.trim())
          .filter((city: string) => !cities.includes(city));

        if (csvCities.length > 0) {
          onChange([...cities, ...csvCities]);
        }
      },
      error: (error) => {
        console.error('CSV parsing error:', error);
        alert('Error parsing CSV file');
      }
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Text Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Enter cities (comma or line separated)
        </label>
        <div className="flex gap-2">
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Bristol, Birmingham, Manchester..."
            className="flex-1 min-h-[100px] px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <Button
            onClick={addCitiesFromText}
            disabled={!textInput.trim()}
            className="self-start"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* File Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload CSV file
        </label>
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            dragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600 mb-2">
            Drag and drop a CSV file here, or click to select
          </p>
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            Select CSV File
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
          />
        </div>
      </div>

      {/* Selected Cities */}
      {cities.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Selected Cities ({cities.length})
          </label>
          <div className="flex flex-wrap gap-2">
            {cities.map((city, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                {city}
                <button
                  onClick={() => removeCityByIndex(index)}
                  className="hover:bg-blue-200 rounded-full p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}