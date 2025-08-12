# Common AI Mistakes to Avoid

This file tracks recurring mistakes made by AI assistants. Reference this file when requesting changes to prevent these issues.

## ⚠️ Critical Mistakes

### 1. Modifying Unrelated Code
**Issue:** AI changes code that wasn't requested to be modified
**Solution:** Explicitly state: "Only modify the specific function/component mentioned. Do not change any other code."

### 2. Removing Existing Functionality
**Issue:** AI removes working features when adding new ones
**Solution:** Say: "Add this feature while preserving all existing functionality."

### 3. Exposing Secrets in Client Code
**Issue:** AI puts API keys or secrets in client-side code
**Solution:** Always remind: "Keep all secrets server-side only. Use NEXT_PUBLIC_ prefix only for public values."

### 4. Ignoring TypeScript Errors
**Issue:** AI generates code with TypeScript errors
**Solution:** Request: "Ensure all TypeScript types are properly defined and there are no type errors."

## 🔄 Recurring Patterns

### 5. Forgetting Loading States
**Issue:** AI creates data fetching without loading indicators
**Fix:** Always include loading, error, and success states

### 6. Using Wrong Import Paths
**Issue:** AI uses incorrect import paths or missing @/ alias
**Fix:** Use @/ for all internal imports from project root

### 7. Inline Styles Instead of Tailwind
**Issue:** AI uses style={{ }} instead of Tailwind classes
**Fix:** Always use Tailwind CSS classes, never inline styles

### 8. Console.log in Production
**Issue:** AI leaves console.log statements in code
**Fix:** Remove all console.log before committing

### 9. Missing Error Boundaries
**Issue:** AI doesn't handle potential errors in async operations
**Fix:** Always wrap async operations in try-catch blocks

### 10. Forgetting Mobile Responsiveness
**Issue:** AI creates desktop-only layouts
**Fix:** Always use responsive Tailwind classes (sm:, md:, lg:)

## 📝 Component-Specific Issues

### 11. Not Following Existing Patterns
**Issue:** AI creates components that don't match existing code style
**Fix:** Reference existing components as examples

### 12. Props Without TypeScript Interfaces
**Issue:** AI creates components without proper prop types
**Fix:** Always define ComponentNameProps interface

### 13. Missing Key Props in Lists
**Issue:** AI forgets to add key prop when mapping arrays
**Fix:** Always include unique key prop in mapped elements

### 14. Direct DOM Manipulation
**Issue:** AI uses document.getElementById instead of React patterns
**Fix:** Use React refs and state, never direct DOM manipulation

## 🛡️ Security Issues

### 15. No Input Validation
**Issue:** AI doesn't validate user inputs
**Fix:** Always validate with Zod on server-side

### 16. Missing Authorization Checks
**Issue:** AI doesn't verify user permissions
**Fix:** Check user authorization for every protected action

### 17. SQL Injection Vulnerable Code
**Issue:** AI concatenates user input into queries
**Fix:** Always use parameterized queries with Supabase

### 18. Predictable IDs in URLs
**Issue:** AI uses sequential IDs that can be guessed
**Fix:** Use UUIDs or verify ownership server-side

## 🎨 UI/UX Issues

### 19. Missing Hover/Focus States
**Issue:** AI forgets interactive states
**Fix:** Include hover:, focus:, and active: states

### 20. No Disabled States
**Issue:** AI doesn't handle disabled button/input states
**Fix:** Add disabled styles and prevent interactions

### 21. Missing Accessibility Attributes
**Issue:** AI forgets ARIA labels and semantic HTML
**Fix:** Include proper ARIA attributes and semantic elements

## 🚀 Performance Issues

### 22. Not Using Server Components
**Issue:** AI makes everything a client component unnecessarily
**Fix:** Use Server Components by default, client only when needed

### 23. Missing Image Optimization
**Issue:** AI uses <img> instead of Next.js Image
**Fix:** Always use next/image for images

### 24. Fetching in Loops
**Issue:** AI makes multiple API calls in loops
**Fix:** Batch requests or fetch data in parallel

### 25. No Debouncing on Search
**Issue:** AI triggers search on every keystroke
**Fix:** Implement debouncing for search inputs

## 📦 Package/Import Issues

### 26. Installing Unnecessary Packages
**Issue:** AI suggests new packages for simple tasks
**Fix:** Use built-in solutions first, packages only when necessary

### 27. Wrong Package Versions
**Issue:** AI uses outdated or incompatible package versions
**Fix:** Check package.json for existing versions

### 28. Importing from Wrong Location
**Issue:** AI imports from node_modules directly
**Fix:** Import from package name, not node_modules path

## 🔧 How to Use This File

1. **Before requesting changes:** Review relevant sections
2. **In your prompt:** Mention this file: "Avoid mistakes listed in AI_MISTAKES.md"
3. **After AI response:** Check if any of these mistakes were made
4. **Add new mistakes:** When you spot recurring issues, add them here

## 📌 Prevention Prompt Template

"Please implement [feature] while:
- Following patterns in existing code
- Avoiding mistakes listed in AI_MISTAKES.md
- Only modifying files related to this feature
- Preserving all existing functionality
- Ensuring TypeScript compliance
- Including proper error handling
- Adding loading states
- Using Tailwind classes only
- Implementing mobile responsiveness"

---

**Remember:** The more specific you are about what NOT to do, the better results you'll get!