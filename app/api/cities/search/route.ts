import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { CreateCitySearchSchema } from '@/lib/validations/api';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. Parse and validate request body
    const body = await request.json();
    const validatedData = CreateCitySearchSchema.parse(body);

    // 3. Create city search record
    const job_id = uuidv4();
    
    const { data: citySearch, error: insertError } = await supabase
      .from('city_searches')
      .insert({
        id: job_id,
        name: validatedData.cities.join(', '),
        params: {
          cities: validatedData.cities,
          filters: validatedData.filters,
        },
        status: 'queued',
        progress: {
          cities_done: 0,
          total: validatedData.cities.length,
        },
        user_id: user.id,
      })
      .select()
      .single();

    if (insertError) {
      console.error('Database error:', insertError);
      return NextResponse.json(
        { error: 'Failed to create search' },
        { status: 500 }
      );
    }

    // 4. TODO: Kick off background job for ingestion/enrichment
    // For now, we'll process immediately in a mock way
    
    return NextResponse.json(
      { 
        job_id,
        status: 'queued',
        message: 'City search created successfully'
      },
      { status: 201 }
    );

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