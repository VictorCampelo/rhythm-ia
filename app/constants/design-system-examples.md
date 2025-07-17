# Design System Usage Examples

This document provides examples of how to use the design system constants and utilities throughout the application.

## CSS Custom Properties Usage

```css
/* Using CSS custom properties directly */
.my-component {
  padding: var(--space-4);
  margin: var(--space-2);
  font-size: var(--text-base);
  min-height: var(--touch-target-md);
}

/* Using component spacing patterns */
.card {
  padding: var(--card-padding);
  margin: var(--card-margin);
}

.card > * + * {
  margin-top: var(--card-gap);
}
```

## Tailwind Classes with Design System

```jsx
// Using extended Tailwind classes
<div className="p-ds-lg m-ds-sm text-ds-base h-touch-md">
  Content with design system spacing
</div>

// Using utility classes
<div className="card-spacing touch-target-md">
  Card with consistent spacing
</div>

// Using page container
<div className="page-container section-spacing">
  Page content with proper spacing
</div>
```

## TypeScript Constants Usage

```tsx
import { DESIGN_SYSTEM, SPACING, TYPOGRAPHY } from '@/app/constants/design-system';
import { getSpacing, touchFriendlyButton, cardSpacing } from '@/app/lib/utils/design-system';

// Using constants directly
const MyComponent = () => (
  <div style={{ padding: SPACING.lg, fontSize: TYPOGRAPHY.fontSize.base }}>
    Content
  </div>
);

// Using utility functions
const ButtonComponent = () => (
  <button className={touchFriendlyButton('large')}>
    Touch-friendly button
  </button>
);

// Using card spacing utility
const CardComponent = () => (
  <div className={cardSpacing()}>
    Card content with consistent spacing
  </div>
);
```

## Responsive Design Examples

```tsx
import { responsiveSpacing, responsiveTypography } from '@/app/lib/utils/design-system';

// Responsive spacing
<div className={responsiveSpacing('sm', 'lg', 'xl')}>
  Responsive padding
</div>

// Responsive typography
<h1 className={responsiveTypography('lg', 'xl', '2xl')}>
  Responsive heading
</h1>

// Using Tailwind responsive classes with design tokens
<div className="p-ds-sm md:p-ds-lg lg:p-ds-xl">
  Responsive padding with design tokens
</div>
```

## Common Patterns

### Cards
```tsx
// Method 1: Using utility class
<div className="card-spacing">
  <h3>Card Title</h3>
  <p>Card content</p>
</div>

// Method 2: Using Tailwind with design tokens
<div className="p-ds-lg m-ds-sm space-y-ds-sm">
  <h3>Card Title</h3>
  <p>Card content</p>
</div>
```

### Buttons
```tsx
// Touch-friendly button
<button className="touch-target-md button-spacing">
  Accessible Button
</button>

// Using utility function
<button className={touchFriendlyButton('medium')}>
  Generated Button Classes
</button>
```

### Navigation
```tsx
<nav className="nav-spacing">
  <a href="/">Home</a>
  <a href="/about">About</a>
</nav>
```

### Page Layout
```tsx
<div className="page-container">
  <div className="section-spacing">
    <section>Section 1</section>
    <section>Section 2</section>
    <section>Section 3</section>
  </div>
</div>
```

## Media Queries in JavaScript

```tsx
import { mediaQueries, matchesBreakpoint } from '@/app/lib/utils/design-system';

// Using media queries
const isMobile = !matchesBreakpoint('md');

// In useEffect or event handlers
useEffect(() => {
  const mediaQuery = window.matchMedia(mediaQueries.md);
  const handleChange = (e) => {
    if (e.matches) {
      // Desktop layout
    } else {
      // Mobile layout
    }
  };
  
  mediaQuery.addEventListener('change', handleChange);
  return () => mediaQuery.removeEventListener('change', handleChange);
}, []);
```

## Best Practices

1. **Prefer design system tokens over arbitrary values**
   ```tsx
   // Good
   <div className="p-ds-lg">
   
   // Avoid
   <div className="p-4">
   ```

2. **Use utility functions for complex patterns**
   ```tsx
   // Good
   <button className={touchFriendlyButton('large')}>
   
   // Avoid
   <button className="h-14 px-4 min-h-11">
   ```

3. **Use CSS custom properties for dynamic styling**
   ```css
   /* Good */
   .dynamic-component {
     padding: var(--space-4);
   }
   
   /* Avoid hardcoded values */
   .dynamic-component {
     padding: 16px;
   }
   ```

4. **Leverage responsive utilities**
   ```tsx
   // Good - responsive with design tokens
   <div className="p-ds-sm md:p-ds-lg lg:p-ds-xl">
   
   // Good - using utility function
   <div className={responsiveSpacing('sm', 'lg', 'xl')}>
   ```