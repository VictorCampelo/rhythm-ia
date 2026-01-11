# Requirements Document: Studio Settings Optimization

## Introduction

The Studio feature allows creators to generate rhythm game patterns from audio files. Currently, advanced generation settings are scattered throughout the UI and are not presented to users before auto-generation begins. Additionally, the responsive layout doesn't adapt well to mobile devices, making the studio difficult to use on smaller screens. This feature improves the settings workflow by consolidating configuration options, presenting them before generation, and optimizing the layout for all device sizes.

## Glossary

- **Generation Settings**: Parameters that control how notes and groups are created from audio (minGroupSize, maxGroupSize, maxTimeGapMs, etc.)
- **Difficulty Multipliers**: Preset adjustments to generation settings based on difficulty level (easy, medium, hard)
- **Responsive Layout**: UI that adapts to different screen sizes and orientations
- **Mobile Layout**: Optimized interface for devices with screens smaller than 1024px
- **Settings Panel**: Consolidated UI section where all generation settings are displayed and configured
- **Auto-Generation**: Automatic creation of notes and groups from audio timestamps using generation settings

## Requirements

### Requirement 1: Pre-Generation Settings Configuration

**User Story:** As a creator, I want to configure generation settings before auto-generating notes, so that I can control the output quality and characteristics upfront.

#### Acceptance Criteria

1. WHEN the user selects a difficulty level, THE Studio SHALL display difficulty-specific generation settings with preset values
2. WHEN the user opens the settings panel before auto-generation, THE Studio SHALL show all available generation settings with current values and descriptions
3. WHEN the user modifies a setting and clicks auto-generate, THE Studio SHALL apply the modified settings to the generation algorithm
4. WHEN the user switches difficulty levels, THE Studio SHALL update all generation settings to match the new difficulty's multipliers

### Requirement 2: Settings Organization and Clarity

**User Story:** As a creator, I want generation settings organized by category, so that I can quickly find and adjust the parameters I need.

#### Acceptance Criteria

1. WHERE settings affect group creation, THE Studio SHALL group them under a "Group Configuration" section
2. WHERE settings affect point positioning, THE Studio SHALL group them under a "Position Configuration" section
3. WHERE settings affect pattern flow, THE Studio SHALL group them under a "Pattern Flow" section
4. WHEN viewing a setting, THE Studio SHALL display a clear label, current value, and description of what the setting controls

### Requirement 3: Mobile-Optimized Layout

**User Story:** As a mobile user, I want the studio interface to adapt to my device's screen size, so that I can create patterns on my phone or tablet.

#### Acceptance Criteria

1. WHEN the viewport width is less than 768px, THE Studio SHALL stack the control panel and canvas vertically
2. WHEN the viewport width is less than 768px, THE Studio SHALL collapse accordion sections by default to save space
3. WHEN the viewport width is less than 768px, THE Studio SHALL use full-width buttons and inputs
4. WHEN the viewport width is 768px or greater, THE Studio SHALL display the control panel and canvas side-by-side

### Requirement 4: Settings Persistence and Presets

**User Story:** As a creator, I want my generation settings to persist across sessions, so that I don't have to reconfigure them every time.

#### Acceptance Criteria

1. WHEN the user modifies a generation setting, THE Studio SHALL save the setting to browser local storage
2. WHEN the user loads the studio page, THE Studio SHALL restore previously saved generation settings from local storage
3. WHEN the user selects a difficulty level, THE Studio SHALL preserve custom settings that don't have difficulty multipliers

### Requirement 5: Settings Preview and Validation

**User Story:** As a creator, I want to see the impact of my settings before generating, so that I can make informed adjustments.

#### Acceptance Criteria

1. WHEN the user adjusts a setting, THE Studio SHALL display the new value in real-time
2. IF the user sets minGroupSize greater than maxGroupSize, THEN THE Studio SHALL display a validation warning
3. IF the user sets invalid parameter combinations, THEN THE Studio SHALL prevent auto-generation and show an error message
4. WHEN the user hovers over a setting label, THE Studio SHALL display a tooltip with detailed information about that setting

### Requirement 6: Responsive Canvas and Preview

**User Story:** As a mobile user, I want the canvas preview to scale appropriately to my screen, so that I can see the generated pattern clearly.

#### Acceptance Criteria

1. WHEN the viewport width is less than 768px, THE Studio SHALL scale the canvas to fit the available width
2. WHEN the viewport width is less than 768px, THE Studio SHALL adjust the canvas height to maintain aspect ratio
3. WHEN the user rotates their device, THE Studio SHALL recalculate and redraw the canvas with the new dimensions
4. WHEN the user toggles high-quality preview, THE Studio SHALL maintain responsive scaling on all screen sizes
