import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { CitySearchResultsQuerySchema } from '@/lib/validations/api';

export async function GET(
  request: NextRequest,
  { params }: { params: { job_id: string } }
) {
  try {
    // 1. Authenticate user
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const query = CitySearchResultsQuerySchema.parse({
      city: searchParams.get('city'),
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
      sort: searchParams.get('sort'),
      order: searchParams.get('order'),
    });

    // 3. Verify user owns this search
    const { data: citySearch, error: searchError } = await supabase
      .from('city_searches')
      .select('id, name, status')
      .eq('id', params.job_id)
      .eq('user_id', user.id)
      .single();

    if (searchError || !citySearch) {
      return NextResponse.json(
        { error: 'Search not found' },
        { status: 404 }
      );
    }

    // 4. Build listings query
    let listingsQuery = supabase
      .from('property_listings')
      .select(`
        *,
        listing_scores(total, factors, weights, calculated_at)
      `)
      .eq('citysearch_id', params.job_id);

    // 5. Apply city filter if specified
    if (query.city && query.city !== 'all') {
      // For now, we'll filter by a simple text search in address
      // In production, this would use proper city boundaries
      listingsQuery = listingsQuery.ilike('address', `%${query.city}%`);
    }

    // 6. Apply sorting
    const sortField = query.sort === 'score' 
      ? 'listing_scores.total'
      : query.sort === 'price'
      ? 'price_gbp'
      : query.sort === 'fibre_distance'
      ? 'road_m_to_fibre'
      : 'road_m_to_substation';

    listingsQuery = listingsQuery.order(sortField, { 
      ascending: query.order === 'asc',
      nullsLast: true 
    });

    // 7. Apply pagination
    const offset = (query.page - 1) * query.limit;
    listingsQuery = listingsQuery.range(offset, offset + query.limit - 1);

    const { data: listings, error: listingsError, count } = await listingsQuery;

    if (listingsError) {
      console.error('Listings query error:', listingsError);
      return NextResponse.json(
        { error: 'Failed to fetch listings' },
        { status: 500 }
      );
    }

    // 8. Get summary statistics
    const { data: summary, error: summaryError } = await supabase
      .from('property_listings')
      .select('id, listing_scores(total)')
      .eq('citysearch_id', params.job_id);

    const summaryStats = {
      total_listings: summary?.length || 0,
      avg_score: summary?.length 
        ? summary.reduce((acc, l) => acc + (l.listing_scores?.[0]?.total || 0), 0) / summary.length
        : 0,
      top_factors: ['fibre_proximity', 'power_proximity'], // TODO: Calculate dynamically
      cities_processed: 1, // TODO: Get from city search params
    };

    return NextResponse.json({
      listings: listings || [],
      scores: listings?.map(l => l.listing_scores?.[0]).filter(Boolean) || [],
      summary: summaryStats,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: count || 0,
        pages: Math.ceil((count || 0) / query.limit),
      },
    });

  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { 
          error: 'Invalid query parameters',
          details: error.errors 
        },
        { status: 400 }
      );
    }

    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}