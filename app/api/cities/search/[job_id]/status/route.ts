import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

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

    // 2. Get job status
    const { data: citySearch, error } = await supabase
      .from('city_searches')
      .select('status, progress, errors, created_at')
      .eq('id', params.job_id)
      .eq('user_id', user.id)
      .single();

    if (error || !citySearch) {
      return NextResponse.json(
        { error: 'Search not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      state: citySearch.status,
      progress: citySearch.progress || { cities_done: 0, total: 1 },
      errors: citySearch.errors || [],
      created_at: citySearch.created_at,
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}