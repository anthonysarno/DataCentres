// Example Button Component Pattern
// This is a reference implementation for creating reusable UI components

import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

// Define button variants using cva
const buttonVariants = cva(
  // Base styles
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-600',
        secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus-visible:ring-gray-400',
        danger: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600',
        outline: 'border border-gray-300 bg-transparent hover:bg-gray-100 focus-visible:ring-gray-400',
        ghost: 'hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-gray-400',
        link: 'text-blue-600 underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 py-2',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

// Define component props
export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

// Create the component with forwardRef for better integration
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className, 
    variant, 
    size, 
    loading = false,
    leftIcon,
    rightIcon,
    disabled,
    children,
    ...props 
  }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading...
          </>
        ) : (
          <>
            {leftIcon && <span className="mr-2">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="ml-2">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button, buttonVariants };

// ============================================
// USAGE EXAMPLES
// ============================================

/*
// Basic usage
<Button>Click me</Button>

// With variants
<Button variant="secondary">Secondary</Button>
<Button variant="danger" size="lg">Delete</Button>

// With loading state
<Button loading={isSubmitting}>
  Submit
</Button>

// With icons
import { Save, ChevronRight } from 'lucide-react';

<Button leftIcon={<Save className="h-4 w-4" />}>
  Save Changes
</Button>

<Button rightIcon={<ChevronRight className="h-4 w-4" />}>
  Continue
</Button>

// In forms
<form onSubmit={handleSubmit}>
  <Button type="submit" loading={isSubmitting}>
    Submit Form
  </Button>
</form>

// With custom styles
<Button className="w-full mt-4">
  Full Width Button
</Button>

// Disabled state
<Button disabled>
  Disabled Button
</Button>
*/

// ============================================
// PATTERN NOTES FOR AI
// ============================================

/*
When creating new components, follow this pattern:

1. Use TypeScript interfaces for all props
2. Use cva for variant management
3. Support forwardRef for better integration
4. Include loading states where appropriate
5. Make components accessible (ARIA attributes)
6. Provide sensible defaults
7. Use cn() utility for className merging
8. Include usage examples in comments
9. Keep components pure and predictable
10. Extract complex logic to hooks

This pattern ensures:
- Consistency across the codebase
- Type safety
- Flexibility and reusability
- Good developer experience
- Accessibility compliance
*/