import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Search, Map, Building, Star, TrendingUp } from 'lucide-react';

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Property Search & Scoring Platform
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          AI-powered property search for data centre site selection. 
          Find suitable properties across multiple cities with automatic infrastructure scoring.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/cities">
            <Button size="lg">
              <Search className="h-5 w-5 mr-2" />
              Start City Search
            </Button>
          </Link>
          <Link href="/map">
            <Button variant="outline" size="lg">
              <Map className="h-5 w-5 mr-2" />
              View Map
            </Button>
          </Link>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center gap-3 mb-4">
            <Search className="h-8 w-8 text-blue-600" />
            <h3 className="text-xl font-semibold">Multi-City Search</h3>
          </div>
          <p className="text-gray-600">
            Search across multiple cities simultaneously. Import from CSV or enter manually.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center gap-3 mb-4">
            <Building className="h-8 w-8 text-green-600" />
            <h3 className="text-xl font-semibold">Infrastructure Analysis</h3>
          </div>
          <p className="text-gray-600">
            Automatic distance calculations to fibre networks and power substations.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center gap-3 mb-4">
            <Star className="h-8 w-8 text-yellow-600" />
            <h3 className="text-xl font-semibold">Smart Scoring</h3>
          </div>
          <p className="text-gray-600">
            Transparent scoring algorithm with customizable weights and factor breakdown.
          </p>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white rounded-lg shadow-sm border p-8 mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Platform Overview
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">0</div>
            <div className="text-gray-600">Total Searches</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">0</div>
            <div className="text-gray-600">Properties Analyzed</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">0</div>
            <div className="text-gray-600">Cities Covered</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">90%</div>
            <div className="text-gray-600">Time Saved</div>
          </div>
        </div>
      </div>

      {/* Quick Start */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-gray-600 mb-6">
            Begin your property search journey. Find the perfect data centre sites with our AI-powered platform.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/cities">
              <Button>
                Start Your First Search
              </Button>
            </Link>
            <Button variant="outline">
              View Documentation
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
