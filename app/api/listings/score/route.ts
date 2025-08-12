import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ScoreListingsSchema } from '@/lib/validations/api';
import { calculatePropertyScore } from '@/lib/scoring/calculate';

export async function POST(request: NextRequest) {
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

    // 2. Parse and validate request body
    const body = await request.json();
    const { listing_ids, weights } = ScoreListingsSchema.parse(body);

    // 3. Get listings that user owns (via city search)
    const { data: listings, error: listingsError } = await supabase
      .from('property_listings')
      .select(`
        *,
        city_searches!inner(user_id)
      `)
      .in('id', listing_ids)
      .eq('city_searches.user_id', user.id);

    if (listingsError) {
      console.error('Listings query error:', listingsError);
      return NextResponse.json(
        { error: 'Failed to fetch listings' },
        { status: 500 }
      );
    }

    if (!listings || listings.length === 0) {
      return NextResponse.json(
        { error: 'No accessible listings found' },
        { status: 404 }
      );
    }

    // 4. Calculate scores for each listing
    const scoredListings = await Promise.all(
      listings.map(async (listing) => {
        const score = calculatePropertyScore(listing, weights);
        
        // 5. Upsert score to database
        const { error: scoreError } = await supabase
          .from('listing_scores')
          .upsert({
            listing_id: listing.id,
            total: score.total,
            factors: score.factors,
            weights: score.weights,
            calculated_at: new Date().toISOString(),
          });

        if (scoreError) {
          console.error('Score upsert error:', scoreError);
        }

        return {
          listing_id: listing.id,
          score,
        };
      })
    );

    return NextResponse.json({
      results: scoredListings,
      message: 'Scores calculated successfully',
    });

  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { 
          error: 'Invalid request data',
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