# Data Fetching Patterns

## Server Components (Preferred)

```typescript
// app/dashboard/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const supabase = createClient();
  
  // Check authentication
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  // Fetch data
  const { data: projects, error } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    throw error; // Will be caught by error.tsx
  }

  return (
    <div>
      {projects.map(project => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}
```

## Client Components with Server Actions

```typescript
// app/actions/projects.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function createProject(formData: FormData) {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;

  const { data, error } = await supabase
    .from('projects')
    .insert({
      title,
      description,
      user_id: user.id,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/dashboard');
  return { data };
}

// app/components/CreateProjectForm.tsx
'use client';

import { createProject } from '@/app/actions/projects';
import { useFormStatus } from 'react-dom';

function SubmitButton() {
  const { pending } = useFormStatus();
  
  return (
    <button disabled={pending}>
      {pending ? 'Creating...' : 'Create Project'}
    </button>
  );
}

export function CreateProjectForm() {
  return (
    <form action={createProject}>
      <input name="title" required />
      <textarea name="description" />
      <SubmitButton />
    </form>
  );
}
```

## Client-Side Fetching with SWR

```typescript
// lib/hooks/useProjects.ts
import useSWR from 'swr';

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Failed to fetch');
  }
  return res.json();
};

export function useProjects() {
  const { data, error, isLoading, mutate } = useSWR(
    '/api/projects',
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  );

  return {
    projects: data?.data,
    isLoading,
    error,
    mutate,
  };
}

// components/ProjectsList.tsx
'use client';

import { useProjects } from '@/lib/hooks/useProjects';

export function ProjectsList() {
  const { projects, isLoading, error } = useProjects();

  if (isLoading) {
    return <ProjectsSkeleton />;
  }

  if (error) {
    return <ErrorMessage message="Failed to load projects" />;
  }

  return (
    <div>
      {projects?.map(project => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}
```

## Parallel Data Fetching

```typescript
// app/dashboard/page.tsx
export default async function DashboardPage() {
  const supabase = createClient();

  // Fetch in parallel
  const [projectsResult, statsResult, recentActivityResult] = await Promise.all([
    supabase.from('projects').select('*').limit(5),
    supabase.from('stats').select('*').single(),
    supabase.from('activity').select('*').order('created_at', { ascending: false }).limit(10),
  ]);

  return (
    <div>
      <StatsCard stats={statsResult.data} />
      <ProjectsList projects={projectsResult.data} />
      <ActivityFeed activities={recentActivityResult.data} />
    </div>
  );
}
```

## Streaming with Suspense

```typescript
// app/dashboard/page.tsx
import { Suspense } from 'react';

async function ProjectsSection() {
  const projects = await fetchProjects(); // Slow query
  return <ProjectsList projects={projects} />;
}

export default function DashboardPage() {
  return (
    <div>
      <h1>Dashboard</h1>
      
      {/* This loads immediately */}
      <QuickStats />
      
      {/* This streams in when ready */}
      <Suspense fallback={<ProjectsSkeleton />}>
        <ProjectsSection />
      </Suspense>
    </div>
  );
}
```

## Optimistic Updates

```typescript
// components/TodoItem.tsx
'use client';

import { useState } from 'react';
import { updateTodo } from '@/app/actions/todos';

export function TodoItem({ todo }) {
  const [optimisticComplete, setOptimisticComplete] = useState(todo.completed);

  async function handleToggle() {
    // Update UI immediately
    setOptimisticComplete(!optimisticComplete);

    // Then sync with server
    const result = await updateTodo(todo.id, { completed: !todo.completed });
    
    if (result.error) {
      // Revert on error
      setOptimisticComplete(todo.completed);
      toast.error('Failed to update');
    }
  }

  return (
    <div>
      <input
        type="checkbox"
        checked={optimisticComplete}
        onChange={handleToggle}
      />
      <span>{todo.title}</span>
    </div>
  );
}
```

## Best Practices

1. **Use Server Components by default** - Fetch data on the server when possible
2. **Implement proper loading states** - Use Suspense and loading skeletons
3. **Handle errors gracefully** - Use error boundaries and fallbacks
4. **Cache appropriately** - Use Next.js caching and revalidation
5. **Optimize queries** - Select only needed fields, use pagination
6. **Parallel fetching** - Use Promise.all() for independent queries
7. **Optimistic updates** - Update UI immediately for better UX