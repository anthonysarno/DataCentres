# AI-Assisted Development Project

This project is set up following best practices for AI-assisted development with Cursor and other AI tools.

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your values
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   ```
   http://localhost:3000
   ```

## 📁 Project Structure

```
/
├── app/                    # Next.js app directory
├── components/            # React components
│   └── ui/               # Reusable UI components
├── lib/                   # Utility functions and hooks
│   ├── utils.ts          # Helper functions
│   ├── hooks/            # Custom React hooks
│   ├── types/            # TypeScript types
│   └── constants/        # App constants
├── instructions/          # AI context documentation
│   ├── components/       # Component examples
│   ├── patterns/         # Code patterns
│   └── examples/         # Implementation examples
├── public/               # Static assets
├── .cursorrules          # Cursor AI rules
├── AI_MISTAKES.md        # Common AI mistakes to avoid
├── SECURITY.md           # Security best practices
└── VISION.md            # Project vision document
```

## 📚 Important Documents

### For Planning
- **VISION.md** - Define your project goals and features here FIRST
- **instructions/README.md** - Documentation structure guide

### For AI Context
- **.cursorrules** - Rules that AI follows automatically in Cursor
- **AI_MISTAKES.md** - Reference this to prevent common AI errors
- **instructions/** - Include relevant files from here in prompts

### For Security
- **SECURITY.md** - Security checklist and best practices
- **.env.example** - Environment variable template

## 🤖 AI Development Workflow

### 1. Before Starting
- [ ] Fill out VISION.md completely
- [ ] Review .cursorrules
- [ ] Set up .env.local

### 2. When Building Features
```
1. Plan the feature in detail
2. Break it into small tasks (3-5 steps)
3. Reference relevant files from instructions/
4. Include "avoid mistakes in AI_MISTAKES.md" in prompts
5. Test each step before moving on
```

### 3. Prompt Template
```
Please implement [specific feature] by:
- Following the pattern in instructions/patterns/[pattern].md
- Using the Button component style from components/ui/button.tsx
- Avoiding mistakes listed in AI_MISTAKES.md
- Only modifying [specific files]
- Including proper TypeScript types
- Adding loading and error states
```

### 4. After Each Feature
- [ ] Run `npm run build` to check for errors
- [ ] Run `npm run lint` to check code style
- [ ] Test all functionality
- [ ] Commit to Git with clear message

## 🛠️ Available Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # Run ESLint
```

## 🎯 Development Tips

### Use Components Wisely
```tsx
// Import reusable components
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

// Use them consistently
<Button variant="primary" loading={isLoading}>
  Submit
</Button>
```

### Follow Patterns
- Check `instructions/patterns/` for established patterns
- Use Server Components by default
- Client Components only when needed (interactions, hooks)

### Git Workflow
```bash
# After completing a feature
git add .
git commit -m "feat: add user authentication"

# Create meaningful commits
feat: add new feature
fix: fix bug
docs: update documentation
style: formatting changes
refactor: code restructuring
test: add tests
chore: maintenance tasks
```

## 🔐 Security Reminders

1. **Never commit .env.local**
2. **Always validate inputs with Zod**
3. **Check user permissions for every action**
4. **Use NEXT_PUBLIC_ only for public values**
5. **Review SECURITY.md regularly**

## 📈 Next Steps

1. **Set up Supabase:**
   - Create project at supabase.com
   - Add credentials to .env.local
   - Set up authentication

2. **Plan your features:**
   - Complete VISION.md
   - Break down into MVPs
   - Create GitHub issues

3. **Start building:**
   - One feature at a time
   - Test as you go
   - Commit frequently

## 🆘 Troubleshooting

### AI gives wrong output?
- Check your prompt specificity
- Reference AI_MISTAKES.md
- Include example files
- Break into smaller tasks

### TypeScript errors?
- Run `npm run type-check`
- Check interfaces in lib/types/
- Ensure all props have types

### Build fails?
- Check console for errors
- Run `npm run lint`
- Verify all imports
- Check environment variables

## 📞 Support

- Review documentation in `/instructions`
- Check patterns in `/instructions/patterns`
- Reference AI_MISTAKES.md for common issues

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

**Remember:** Clear vision + Good prompts + Small steps = Success! 🚀
