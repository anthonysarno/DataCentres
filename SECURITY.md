# Security Best Practices

## 🔐 Critical Security Rules

### 1. Environment Variables
```bash
# .env.local (NEVER commit this file)
DATABASE_URL=your_database_url
SUPABASE_SERVICE_KEY=your_service_key
STRIPE_SECRET_KEY=your_stripe_key

# Only use NEXT_PUBLIC_ for truly public values
NEXT_PUBLIC_SUPABASE_URL=your_public_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 2. Input Validation (Always use Zod)
```typescript
import { z } from 'zod';

// Define schema
const UserSchema = z.object({
  email: z.string().email().max(255),
  name: z.string().min(1).max(100).regex(/^[a-zA-Z\s]+$/),
  age: z.number().int().positive().max(120),
});

// Validate in API routes
export async function POST(request: Request) {
  const body = await request.json();
  
  try {
    const validatedData = UserSchema.parse(body);
    // Process validated data
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid input' },
      { status: 400 }
    );
  }
}
```

### 3. Authorization Checks
```typescript
// ALWAYS verify user permissions
export async function DELETE(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await request.json();
  
  // Verify ownership
  const { data: resource } = await supabase
    .from('resources')
    .select('user_id')
    .eq('id', id)
    .single();

  if (resource?.user_id !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Now safe to delete
}
```

### 4. SQL Injection Prevention
```typescript
// ❌ NEVER DO THIS
const query = `SELECT * FROM users WHERE email = '${userInput}'`;

// ✅ ALWAYS USE PARAMETERIZED QUERIES
const { data } = await supabase
  .from('users')
  .select('*')
  .eq('email', userInput); // Supabase handles parameterization
```

### 5. XSS Prevention
```typescript
// ❌ NEVER DO THIS
<div dangerouslySetInnerHTML={{ __html: userContent }} />

// ✅ React escapes by default
<div>{userContent}</div>

// If you must render HTML, sanitize it first
import DOMPurify from 'isomorphic-dompurify';
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }} />
```

### 6. CSRF Protection
```typescript
// Next.js handles CSRF for Server Actions
// For custom APIs, implement token validation
import { headers } from 'next/headers';

export async function POST(request: Request) {
  const headersList = headers();
  const referer = headersList.get('referer');
  
  // Verify request origin
  if (!referer?.startsWith(process.env.NEXT_PUBLIC_APP_URL!)) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }
}
```

### 7. Rate Limiting
```typescript
// lib/rate-limit.ts
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'), // 10 requests per 10 seconds
});

// In API route
export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for') ?? 'anonymous';
  const { success } = await ratelimit.limit(ip);
  
  if (!success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429 }
    );
  }
  
  // Process request
}
```

### 8. Secure Headers
```typescript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'",
          },
        ],
      },
    ];
  },
};
```

### 9. Authentication Flow
```typescript
// middleware.ts
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Protect routes
  if (!session && req.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  return res;
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/protected/:path*'],
};
```

### 10. Error Handling
```typescript
// ❌ NEVER EXPOSE DETAILED ERRORS
catch (error) {
  return NextResponse.json(
    { error: error.message, stack: error.stack }, // DON'T DO THIS
    { status: 500 }
  );
}

// ✅ GENERIC ERROR MESSAGES FOR USERS
catch (error) {
  console.error('Server error:', error); // Log for debugging
  return NextResponse.json(
    { error: 'An error occurred. Please try again.' },
    { status: 500 }
  );
}
```

## 🚨 Security Checklist

Before deploying, ensure:

- [ ] All environment variables are in `.env.local` (not committed)
- [ ] `.env.local` is in `.gitignore`
- [ ] All user inputs are validated with Zod
- [ ] Authorization checks on every protected endpoint
- [ ] Rate limiting implemented on all APIs
- [ ] No sensitive data in client-side code
- [ ] Error messages don't expose system details
- [ ] HTTPS enforced in production
- [ ] Security headers configured
- [ ] Dependencies are up to date (`npm audit`)
- [ ] No `console.log` with sensitive data
- [ ] Database has Row Level Security (RLS) enabled
- [ ] File uploads are validated and sanitized
- [ ] Cookies have `Secure` and `HttpOnly` flags
- [ ] CORS properly configured

## 📚 Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security](https://nextjs.org/docs/advanced-features/security-headers)
- [Supabase Security](https://supabase.com/docs/guides/auth/row-level-security)
- [npm audit](https://docs.npmjs.com/cli/v8/commands/npm-audit)

## 🔄 Regular Security Tasks

- Weekly: Run `npm audit` and fix vulnerabilities
- Monthly: Review and rotate API keys
- Quarterly: Security audit of codebase
- Always: Review code for security issues before merging

Remember: **Security is not optional!**