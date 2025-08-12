# API Routes Pattern

## Structure

All API routes should follow this pattern:

```typescript
// app/api/[resource]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

// Define validation schema
const RequestSchema = z.object({
  field1: z.string().min(1),
  field2: z.number().positive(),
});

// GET handler
export async function GET(request: NextRequest) {
  try {
    // 1. Get authenticated user
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    // 3. Verify user has access to resource
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .eq('user_id', user.id)
      .eq('id', id)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: 'Resource not found' },
        { status: 404 }
      );
    }

    // 4. Return data
    return NextResponse.json({ data });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST handler
export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. Parse and validate body
    const body = await request.json();
    const validatedData = RequestSchema.parse(body);

    // 3. Perform operation
    const { data, error } = await supabase
      .from('resources')
      .insert({
        ...validatedData,
        user_id: user.id,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    // 4. Return success response
    return NextResponse.json(
      { data },
      { status: 201 }
    );

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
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

// DELETE handler
export async function DELETE(request: NextRequest) {
  try {
    // 1. Authenticate
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. Get resource ID
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Resource ID required' },
        { status: 400 }
      );
    }

    // 3. Verify ownership and delete
    const { error } = await supabase
      .from('resources')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id); // This ensures user owns the resource

    if (error) {
      throw error;
    }

    // 4. Return success
    return NextResponse.json(
      { message: 'Resource deleted successfully' },
      { status: 200 }
    );

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

## Key Security Points

1. **Always authenticate first**
2. **Validate all inputs with Zod**
3. **Verify user owns/can access the resource**
4. **Never expose detailed errors to client**
5. **Log errors server-side for debugging**
6. **Use TypeScript for type safety**
7. **Implement rate limiting middleware**

## Common Patterns

### Pagination
```typescript
const page = Number(searchParams.get('page')) || 1;
const limit = Number(searchParams.get('limit')) || 10;
const offset = (page - 1) * limit;

const { data, count } = await supabase
  .from('resources')
  .select('*', { count: 'exact' })
  .range(offset, offset + limit - 1);
```

### Filtering
```typescript
let query = supabase.from('resources').select('*');

if (status) {
  query = query.eq('status', status);
}

if (search) {
  query = query.ilike('name', `%${search}%`);
}
```

### Error Response Format
```typescript
interface ErrorResponse {
  error: string;
  details?: any;
  code?: string;
}
```