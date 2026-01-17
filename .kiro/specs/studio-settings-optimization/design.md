# Design Document: Studio Settings Optimization

## Overview

This design improves the Studio feature by reorganizing the settings workflow and optimizing the layout for all device sizes. The key improvements are:

1. **Pre-Generation Settings Panel**: A dedicated modal/drawer that appears before auto-generation, allowing users to configure all settings upfront
2. **Categorized Settings**: Settings grouped by function (group creation, positioning, pattern flow) for better discoverability
3. **Responsive Layout**: Mobile-first design that adapts from single-column on mobile to multi-column on desktop
4. **Settings Persistence**: Local storage integration to remember user preferences
5. **Validation and Feedback**: Real-time validation and helpful tooltips for each setting

## Architecture

### Component Structure

```
StudioClient (main container)
├── ResponsiveLayout (handles breakpoints)
│   ├── ControlPanel (left side, stacks on mobile)
│   │   ├── AudioUploadSection
│   │   ├── DifficultySelector
│   │   ├── GenerationControls
│   │   ├── EditToolsSection
│   │   ├── DetailsAndDataSection
│   │   └── ActionButtonsSection
│   └── CanvasSection (right side, full width on mobile)
│       ├── StudioPreviewCanvas
│       └── CanvasControls
├── SettingsPreviewModal (new)
│   ├── GroupConfigurationSection
│   ├── PositionConfigurationSection
│   ├── PatternFlowSection
│   └── PresetSelector
└── StudioSaveModal
```

### Data Flow

```
User selects difficulty
    ↓
Load difficulty multipliers from defaultSettings
    ↓
Merge with saved custom settings from localStorage
    ↓
Display in SettingsPreviewModal
    ↓
User adjusts settings
    ↓
Validate settings
    ↓
Save to localStorage
    ↓
User clicks auto-generate
    ↓
Apply settings to generation algorithm
```

## Components and Interfaces

### 1. SettingsPreviewModal Component

**Purpose**: Modal/drawer that displays all generation settings before auto-generation

**Props**:

```typescript
interface SettingsPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  settings: GenerationSettings;
  difficulty: Difficulty;
  onSettingChange: (key: keyof GenerationSettings, value: number) => void;
  validationErrors: ValidationError[];
}
```

**Sections**:

- Group Configuration (minGroupSize, maxGroupSize, maxTimeGapMs)
- Position Configuration (minSpacing, groupSpacing, minDist, radius)
- Pattern Flow (angleMinDegrees, flowStrength, flowDamping, groupAngleCosineThreshold)
- Difficulty Preset Selector

### 2. ResponsiveLayout Component

**Purpose**: Manages layout breakpoints and responsive behavior

**Breakpoints**:

- Mobile: < 768px (single column, vertical stack)
- Tablet: 768px - 1024px (single column with adjusted spacing)
- Desktop: ≥ 1024px (two columns, side-by-side)

**Features**:

- Detects viewport changes and recalculates layout
- Collapses accordion sections on mobile by default
- Adjusts canvas dimensions based on available space
- Handles orientation changes on mobile devices

### 3. SettingsManager Hook

**Purpose**: Manages settings state, persistence, and validation

**Functions**:

```typescript
interface SettingsManager {
  settings: GenerationSettings;
  updateSetting: (key: keyof GenerationSettings, value: number) => void;
  applyDifficultyPreset: (difficulty: Difficulty) => void;
  resetToDefaults: () => void;
  validateSettings: () => ValidationError[];
  saveToLocalStorage: () => void;
  loadFromLocalStorage: () => void;
}
```

**Local Storage Keys**:

- `studio_settings_custom`: Custom user settings
- `studio_settings_last_difficulty`: Last selected difficulty
- `studio_settings_version`: Schema version for migrations

### 4. SettingInput Component

**Purpose**: Reusable component for displaying and editing individual settings

**Props**:

```typescript
interface SettingInputProps {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  error?: string;
  tooltip?: string;
}
```

**Features**:

- Slider input with value display
- Tooltip on hover
- Error message display
- Real-time value updates

## Data Models

### GenerationSettings (existing, no changes)

```typescript
interface GenerationSettings {
  minGroupSize: number;
  maxGroupSize: number;
  maxTimeGapMs: number;
  minSpacing: number;
  groupSpacing: number;
  minDist: number;
  radius: number;
  angleMinDegrees: number;
  flowStrength: number;
  flowDamping: number;
  groupAngleCosineThreshold: number;
}
```

### ValidationError (new)

```typescript
interface ValidationError {
  field: keyof GenerationSettings;
  message: string;
  severity: 'warning' | 'error';
}
```

### SettingsMetadata (new)

```typescript
interface SettingMetadata {
  key: keyof GenerationSettings;
  label: string;
  description: string;
  category: 'group' | 'position' | 'flow';
  min: number;
  max: number;
  step: number;
  tooltip: string;
}
```

## Error Handling

### Validation Rules

1. **Group Size Validation**:
   - minGroupSize must be ≥ 2
   - maxGroupSize must be ≥ minGroupSize
   - maxGroupSize must be ≤ 20

2. **Spacing Validation**:
   - minSpacing must be > 0
   - groupSpacing must be > 0
   - minDist must be > 0

3. **Pattern Validation**:
   - angleMinDegrees must be between 10 and 90
   - flowDamping must be between 0.7 and 0.99
   - flowStrength must be between 0.05 and 1

### Error Display

- Validation errors prevent auto-generation
- Warnings are displayed but allow generation to proceed
- Errors are shown inline with the affected setting
- A summary of all errors appears at the top of the modal

## Testing Strategy

### Unit Tests

1. **SettingsManager Hook**:
   - Test settings validation logic
   - Test localStorage persistence
   - Test difficulty preset application
   - Test settings merging with custom values

2. **SettingInput Component**:
   - Test value updates
   - Test min/max constraints
   - Test error display
   - Test tooltip rendering

3. **Validation Functions**:
   - Test all validation rules
   - Test edge cases (boundary values)
   - Test error message generation

### Integration Tests

1. **Settings Workflow**:
   - User selects difficulty → settings update
   - User modifies setting → value persists
   - User closes and reopens studio → settings restored
   - User auto-generates → settings applied to algorithm

2. **Responsive Layout**:
   - Viewport resize → layout recalculates
   - Mobile view → sections collapse
   - Desktop view → side-by-side layout
   - Orientation change → canvas resizes

### Manual Testing

1. Test on various device sizes (mobile, tablet, desktop)
2. Test settings persistence across browser sessions
3. Test validation error scenarios
4. Test difficulty preset switching
5. Test canvas scaling on different viewports

## Design Decisions and Rationales

### 1. Modal vs. Inline Settings

**Decision**: Use a modal/drawer for pre-generation settings
**Rationale**: Separates configuration from generation, making the workflow clearer. Users explicitly confirm settings before generation begins.

### 2. Settings Categorization

**Decision**: Group settings by function (group, position, flow)
**Rationale**: Reduces cognitive load by organizing related settings together. Users can focus on one aspect at a time.

### 3. Local Storage Persistence

**Decision**: Save settings to browser local storage
**Rationale**: Improves UX by remembering user preferences without requiring backend changes. Respects user's customization across sessions.

### 4. Mobile-First Responsive Design

**Decision**: Start with mobile layout, enhance for larger screens
**Rationale**: Ensures the studio works on all devices. Mobile users get a functional experience, desktop users get an optimized layout.

### 5. Real-Time Validation

**Decision**: Validate settings as user types, show errors immediately
**Rationale**: Provides immediate feedback, preventing invalid configurations before generation starts.

## Responsive Breakpoints

### Mobile (< 768px)

- Single column layout
- Canvas full width
- Control panel below canvas
- Accordion sections collapsed by default
- Full-width buttons and inputs
- Reduced padding and margins

### Tablet (768px - 1024px)

- Single column layout
- Canvas full width
- Control panel below canvas
- Accordion sections expanded
- Adjusted spacing for readability

### Desktop (≥ 1024px)

- Two column layout (1/3 control panel, 2/3 canvas)
- Side-by-side arrangement
- All accordion sections expanded
- Optimal spacing and typography

## Implementation Notes

1. Use CSS media queries and Tailwind's responsive utilities for layout
2. Implement ResizeObserver for dynamic canvas scaling
3. Use React hooks for settings state management
4. Leverage existing UI components (Slider, Accordion, etc.)
5. Maintain backward compatibility with existing generation algorithm
6. Consider accessibility (ARIA labels, keyboard navigation)
