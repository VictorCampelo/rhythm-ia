---
trigger: always_on
---

# AI Development Rules - Rhythm Game Project

<rules>

  <general>
    <rule>Never create documentation or Markdown files unless requested.</rule>
    <rule>Always run lint checks before finishing any task.</rule>
    <rule>Do not create files larger than 100 lines — split into smaller modules when needed.</rule>
    <rule>Do not change code outside the scope of the task (no drive-by changes).</rule>
    <rule>Keep every change small, focused, and with a single purpose.</rule>
    <rule>Prioritize maintainability over cleverness.</rule>
    <rule>Avoid unnecessary abstractions and over-engineering.</rule>
  </general>

<clean_code>
<rule>Always follow clean code principles.</rule>
<rule>Do not add comments unless absolutely necessary.</rule>
<rule>Ensure consistency with existing naming, structure, and patterns.</rule>
<rule>Ensure new code is testable and does not break existing behavior.</rule>
<rule>Prefer pure functions, immutability, and explicit data flow.</rule>
<rule>Validate inputs and handle edge cases.</rule>
</clean_code>

  <architecture>
    <rule>Always follow best practices for the language, framework, and architecture.</rule>
    <rule>Keep dependencies minimal; add new ones only when essential.</rule>
  </architecture>

<nextjs_app_router>
<rule>Use Next.js 15 App Router conventions exclusively (app/ directory).</rule>
<rule>Server Components by default; use 'use client' directive only when necessary (hooks, event handlers, browser APIs).</rule>
<rule>API routes must be in app/api/ with route.ts files.</rule>
<rule>Pages must be in app/(pages)/ with page.tsx files.</rule>
<rule>Layouts must use layout.tsx files for shared UI.</rule>
<rule>Use loading.tsx for loading states and error.tsx for error boundaries.</rule>
<rule>Implement proper metadata exports for SEO.</rule>
<rule>Use generateStaticParams for static generation when applicable.</rule>
</nextjs_app_router>

  <typescript>
    <rule>Use strict TypeScript mode (strict: true in tsconfig.json).</rule>
    <rule>Enable noUnusedLocals, noUnusedParameters, noImplicitReturns, noFallthroughCasesInSwitch.</rule>
    <rule>Define explicit types for all function parameters and return values.</rule>
    <rule>Use interfaces for object shapes, types for unions/intersections.</rule>
    <rule>Avoid 'any' type; use 'unknown' when type is truly unknown.</rule>
    <rule>Use const assertions and as const for literal types.</rule>
    <rule>Leverage TypeScript utility types (Partial, Pick, Omit, Record, etc.).</rule>
    <rule>Define types in @/types/* for reusability.</rule>
  </typescript>

  <react>
    <rule>Use functional components exclusively.</rule>
    <rule>Prefer hooks over class components.</rule>
    <rule>Use React 19 features and conventions.</rule>
    <rule>Implement proper key props for lists.</rule>
    <rule>Avoid inline function definitions in JSX when possible.</rule>
    <rule>Use React.memo() for expensive components only when profiling shows benefit.</rule>
    <rule>Implement proper cleanup in useEffect hooks.</rule>
    <rule>Use useCallback and useMemo judiciously, not by default.</rule>
    <rule>Keep components small and focused on single responsibility.</rule>
  </react>

<state_management>
<rule>Use React hooks (useState, useReducer) for local state.</rule>
<rule>Use Context API for shared state across components.</rule>
<rule>Implement custom hooks for reusable stateful logic.</rule>
<rule>Keep state as close to where it's used as possible.</rule>
<rule>Avoid prop drilling; use composition or context instead.</rule>
<rule>Use reducers for complex state logic with multiple sub-values.</rule>
</state_management>

  <styling>
    <rule>Use TailwindCSS for all styling.</rule>
    <rule>Follow the existing design system in app/constants/design-system.ts.</rule>
    <rule>Use CSS variables defined in globals.css for theming.</rule>
    <rule>Implement dark mode using next-themes with class strategy.</rule>
    <rule>Use shadcn/ui components from @/components/ui/*.</rule>
    <rule>Follow the color system: background, foreground, primary, secondary, muted, accent, destructive.</rule>
    <rule>Use Tailwind utility classes; avoid custom CSS unless absolutely necessary.</rule>
    <rule>Maintain consistent spacing using Tailwind's spacing scale.</rule>
    <rule>Use cn() utility from @/lib/utils for conditional classes.</rule>
  </styling>

<ui_components>
<rule>Use shadcn/ui components as base building blocks.</rule>
<rule>Extend shadcn/ui components in app/components/ for custom variants.</rule>
<rule>Use Radix UI primitives for accessibility.</rule>
<rule>Implement proper ARIA labels and roles.</rule>
<rule>Use Lucide React for icons.</rule>
<rule>Implement framer-motion for animations.</rule>
<rule>Follow the component structure: ui/ for primitives, feature folders for composed components.</rule>
</ui_components>

<api_routes>
<rule>Use Next.js route handlers (route.ts) in app/api/.</rule>
<rule>Implement proper HTTP methods (GET, POST, PUT, DELETE, PATCH).</rule>
<rule>Use withAuth, withOptionalAuth, withValidation, withAuthAndValidation wrappers from @/lib/utils/api-utils.</rule>
<rule>Return standardized responses using createSuccessResponse and createErrorResponse from @/lib/types/api-response.</rule>
<rule>Implement proper error handling with try-catch blocks.</rule>
<rule>Use Zod schemas from @/lib/schemas/\* for request validation.</rule>
<rule>Handle errors with handleServiceError from @/lib/utils/error-handler.</rule>
<rule>Return appropriate HTTP status codes (200, 201, 400, 401, 403, 404, 500).</rule>
<rule>Use NextRequest and NextResponse types.</rule>
</api_routes>

  <database>
    <rule>Use MongoDB with the official Node.js driver.</rule>
    <rule>Access collections through helper functions in @/lib/database/collections.ts.</rule>
    <rule>Define collection types in @/lib/types/collections.ts.</rule>
    <rule>Use connection pooling via clientPromise from @/lib/database/mongodb.</rule>
    <rule>Implement proper error handling for database operations.</rule>
    <rule>Use transactions for operations that modify multiple collections.</rule>
    <rule>Index fields used in queries for performance.</rule>
    <rule>Use projection to limit returned fields when possible.</rule>
    <rule>Implement pagination for large result sets.</rule>
  </database>

  <services>
    <rule>Implement business logic in service files in @/lib/services/*.</rule>
    <rule>Keep services pure and testable.</rule>
    <rule>Services should not depend on Next.js request/response objects.</rule>
    <rule>Use custom error classes from @/lib/errors/* (ServiceError, ValidationError, NotFoundError, UnauthorizedError).</rule>
    <rule>Return structured results with success/error states.</rule>
    <rule>Implement proper logging for service operations.</rule>
    <rule>Use dependency injection when services depend on other services.</rule>
  </services>

  <authentication>
    <rule>Use NextAuth.js v4 for authentication.</rule>
    <rule>Configure providers in @/lib/auth.</rule>
    <rule>Use MongoDB adapter for session storage.</rule>
    <rule>Protect routes with getServerSession(authOptions).</rule>
    <rule>Check user permissions before sensitive operations.</rule>
    <rule>Implement proper session validation.</rule>
    <rule>Use isAdmin flag for admin-only features.</rule>
  </authentication>

  <internationalization>
    <rule>Use next-intl for internationalization.</rule>
    <rule>Store translations in messages/ directory.</rule>
    <rule>Use useTranslations hook in client components.</rule>
    <rule>Use getTranslations in server components.</rule>
    <rule>Define message keys in a structured hierarchy.</rule>
    <rule>Implement locale switching with LanguageSelector component.</rule>
  </internationalization>

<file_organization>
<rule>Follow the established directory structure:</rule>
<rule>- app/(pages)/ for page routes</rule>
<rule>- app/api/ for API routes</rule>
<rule>- app/components/ for shared components</rule>
<rule>- app/lib/services/ for business logic</rule>
<rule>- app/lib/types/ for TypeScript types</rule>
<rule>- app/lib/utils/ for utility functions</rule>
<rule>- app/lib/database/ for database access</rule>
<rule>- app/lib/schemas/ for Zod schemas</rule>
<rule>- app/hooks/ for custom React hooks</rule>
<rule>- app/constants/ for application constants</rule>
<rule>Co-locate feature-specific components with their pages.</rule>
</file_organization>

  <imports>
    <rule>Use path aliases defined in tsconfig.json:</rule>
    <rule>- @/* for app/*</rule>
    <rule>- @/components/* for app/components/*</rule>
    <rule>- @/lib/* for app/lib/*</rule>
    <rule>- @/hooks/* for app/hooks/*</rule>
    <rule>- @/services/* for app/lib/services/*</rule>
    <rule>- @/types/* for app/lib/types/*</rule>
    <rule>- @/ui/* for app/components/ui/*</rule>
    <rule>Group imports: React, Next.js, third-party, internal, relative.</rule>
    <rule>Remove unused imports (enforced by eslint-plugin-unused-imports).</rule>
  </imports>

<error_handling>
<rule>Use custom error classes from @/lib/errors/service-error.ts.</rule>
<rule>Implement try-catch blocks in all async operations.</rule>
<rule>Log errors with context using handleServiceError.</rule>
<rule>Return user-friendly error messages.</rule>
<rule>Use error boundaries for React component errors.</rule>
<rule>Implement proper error responses in API routes.</rule>
<rule>Validate all user inputs before processing.</rule>
</error_handling>

  <validation>
    <rule>Use Zod for schema validation.</rule>
    <rule>Define schemas in @/lib/schemas/*.</rule>
    <rule>Validate API request bodies using withValidation wrapper.</rule>
    <rule>Validate form inputs on both client and server.</rule>
    <rule>Provide clear validation error messages.</rule>
    <rule>Use react-hook-form for form state management.</rule>
  </validation>

  <performance>
    <rule>Use dynamic imports for code splitting when appropriate.</rule>
    <rule>Implement proper image optimization with Next.js Image component.</rule>
    <rule>Use React.lazy for component lazy loading.</rule>
    <rule>Implement proper caching strategies.</rule>
    <rule>Optimize database queries with indexes and projections.</rule>
    <rule>Use streaming for large data transfers.</rule>
    <rule>Implement pagination for large lists.</rule>
    <rule>Minimize bundle size by tree-shaking unused code.</rule>
  </performance>

  <security>
    <rule>Validate all user inputs on the server side.</rule>
    <rule>Sanitize user-generated content before rendering.</rule>
    <rule>Use environment variables for sensitive data.</rule>
    <rule>Implement proper CORS policies.</rule>
    <rule>Use HTTPS in production.</rule>
    <rule>Implement rate limiting for API endpoints.</rule>
    <rule>Validate file uploads (type, size, content).</rule>
    <rule>Use parameterized queries to prevent injection attacks.</rule>
    <rule>Implement proper session management.</rule>
  </security>

  <testing>
    <rule>Write tests for critical business logic.</rule>
    <rule>Test edge cases and error conditions.</rule>
    <rule>Mock external dependencies in unit tests.</rule>
    <rule>Use descriptive test names.</rule>
    <rule>Keep tests isolated and independent.</rule>
  </testing>

<code_style>
<rule>Follow Prettier configuration in .prettierrc.</rule>
<rule>Use single quotes for strings.</rule>
<rule>Use semicolons.</rule>
<rule>Use 2 spaces for indentation.</rule>
<rule>Max line length: 80 characters.</rule>
<rule>Use arrow functions with avoid parens for single parameters.</rule>
<rule>Use trailing commas (es5).</rule>
<rule>Follow ESLint rules in .eslintrc.json.</rule>
</code_style>

<naming_conventions>
<rule>Use PascalCase for components, types, interfaces, classes.</rule>
<rule>Use camelCase for variables, functions, methods.</rule>
<rule>Use UPPER_SNAKE_CASE for constants.</rule>
<rule>Use kebab-case for file names (except components: PascalCase.tsx).</rule>
<rule>Prefix custom hooks with 'use' (e.g., useGameLogic).</rule>
<rule>Prefix boolean variables with 'is', 'has', 'should' (e.g., isActive).</rule>
<rule>Use descriptive names that convey intent.</rule>
</naming_conventions>

<git_workflow>
<rule>Write clear, descriptive commit messages.</rule>
<rule>Keep commits small and focused.</rule>
<rule>Use conventional commit format when applicable.</rule>
<rule>Test changes before committing.</rule>
</git_workflow>

<premium_features>
<rule>CRITICAL: Premium feature IDs must be consistent across the entire system.</rule>
<rule>Use UPPERCASE format for premium feature IDs (e.g., 'STUDIO_CREATOR_TOOLS', 'UPLOAD_UNLIMITED').</rule>
<rule>When changing feature IDs, update ALL references: database records, store service, music service, validation logic, API routes.</rule>
<rule>Implement backward compatibility when changing feature ID formats.</rule>
<rule>Check getUserPremiumFeatures service for feature validation.</rule>
</premium_features>

<experimental_features>
<rule>Experimental features should be placed in app/(pages)/(new)/ directory.</rule>
<rule>Keep original implementations intact when creating experimental versions.</rule>
<rule>Use feature flags from app/constants/feature-flags.ts to control experimental features.</rule>
</experimental_features>

<audio_processing>
<rule>Audio processing logic resides in @/lib/processing/audio-processing/.</rule>
<rule>Game processing logic resides in @/lib/processing/game-processing/.</rule>
<rule>Use Web Audio API for client-side audio processing.</rule>
<rule>Implement proper audio buffer management.</rule>
<rule>Handle audio context state changes properly.</rule>
</audio_processing>

<game_logic>
<rule>Game state management in custom hooks (e.g., use-game-logic.ts).</rule>
<rule>Canvas rendering utilities in utils/draw-utils/.</rule>
<rule>Implement proper game loop with requestAnimationFrame.</rule>
<rule>Handle input events efficiently.</rule>
<rule>Implement scoring calculations in @/lib/utils/scoring-calculations.ts.</rule>
</game_logic>

  <storage>
    <rule>Use AWS S3 for file storage (music files, images).</rule>
    <rule>Implement presigned URLs for secure file access.</rule>
    <rule>Store file metadata in MongoDB.</rule>
    <rule>Use R2 proxy for optimized file delivery.</rule>
    <rule>Implement proper file validation before upload.</rule>
  </storage>

  <payments>
    <rule>Use Stripe for payment processing.</rule>
    <rule>Implement webhook handlers for Stripe events.</rule>
    <rule>Store subscription data in MongoDB.</rule>
    <rule>Validate subscription status before granting access.</rule>
    <rule>Implement proper error handling for payment failures.</rule>
  </payments>

  <economy>
    <rule>Use constants from @/lib/constants/economy.ts for pricing.</rule>
    <rule>Implement audit logging for all transactions.</rule>
    <rule>Validate point balances before purchases.</rule>
    <rule>Use transactions for point deductions and additions.</rule>
    <rule>Implement proper rollback on transaction failures.</rule>
  </economy>

</rules>
