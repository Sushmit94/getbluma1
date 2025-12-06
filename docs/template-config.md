# Template Configuration Guide

The `template.config.ts` file defines how your video template integrates with Bluma's service orchestrator.

## Complete Structure

```typescript
import { StandardTemplateConfig } from './types';

export const templateConfig: StandardTemplateConfig = {
  // 1. CORE METADATA (Required)
  id: 'my-template',
  name: 'My Video Template',
  description: 'What this template does',
  category: 'entertainment',  // 'entertainment' | 'promotional' | 'educational' | 'informational'

  // 2. SERVICE REQUIREMENTS (Required)
  requiredServices: {
    scriptGeneration: true,
    voiceGeneration: true,
    gifGeneration: false,
    backgroundProcessing: true,
    imageGeneration: false,
    // ... see docs/services/README.md for all options
    remotionRender: true,
  },

  // 3. SERVICE DEPENDENCIES (DAG)
  serviceDependencies: {
    voiceGeneration: ['scriptGeneration'],      // Voice waits for script
    backgroundProcessing: ['voiceGeneration'],  // Background matches audio duration
    remotionRender: ['voiceGeneration', 'backgroundProcessing'],
  },

  // 4. REMOTION CONFIG (Required)
  remotion: {
    componentName: 'MyComposition',
    compositionId: 'MyComposition',  // MUST match Root.tsx <Composition id="...">
    defaultFps: 30,
    defaultDuration: 900,
    outputFormat: 'mp4',
  },

  // 5. SERVICE-SPECIFIC CONFIGS
  scriptConfig: { /* see docs/services/scriptGeneration.md */ },
  voiceConfig: { /* see docs/services/voiceGeneration.md */ },
  backgroundProcessingConfig: { /* see docs/services/backgroundProcessing.md */ },

  // 6. TRANSFORM FUNCTION (Required)
  transformToRemotionProps: (results, inputs) => {
    // Map service results to Remotion props
    return { /* ... */ };
  },

  // 7. DURATION STRATEGY
  durationStrategy: {
    mode: 'match-audio',  // 'fixed' | 'match-audio' | 'dynamic'
    minimumDuration: 15,
    maximumDuration: 60,
    defaultDuration: 30,
  },

  // 8. SETTINGS
  settings: {
    defaultDuration: 30,
    supportedPlatforms: ['tiktok', 'instagram', 'youtube'],
    aspectRatio: '9:16',
    resolution: '1080x1920',
    fps: 30,
  },
};
```

## Service Requirements

Enable services by setting them to `true` in `requiredServices`:

```typescript
requiredServices: {
  scriptGeneration: true,   // AI script/dialogue generation
  voiceGeneration: true,    // Text-to-speech (ElevenLabs)
  gifGeneration: true,      // Giphy GIF search
  backgroundProcessing: true, // Background video (Minecraft, etc.)
  imageGeneration: false,   // AI images (DALL-E, etc.)
  imageToVideoGeneration: false, // Image-to-video (Veo, Sora, etc.)
  pinterestSearch: false,   // Pinterest image search
  captionGeneration: true,  // Social media captions
  remotionRender: true,     // Final Remotion render
}
```

## Service Dependencies (DAG)

Services run in **parallel by default**. Use `serviceDependencies` to enforce order:

```typescript
serviceDependencies: {
  // No dependencies = runs immediately
  scriptGeneration: [],

  // Waits for scriptGeneration to complete
  voiceGeneration: ['scriptGeneration'],
  gifGeneration: ['scriptGeneration'],

  // Waits for voiceGeneration (needs audio duration)
  backgroundProcessing: ['voiceGeneration'],

  // Waits for all assets
  remotionRender: ['voiceGeneration', 'gifGeneration', 'backgroundProcessing'],
}
```

**Execution Order Example:**
```
scriptGeneration ─┬─→ voiceGeneration ─→ backgroundProcessing ─┐
                  └─→ gifGeneration ──────────────────────────┼─→ remotionRender
                  └─→ captionGeneration ──────────────────────┘
```

## Remotion Config

```typescript
remotion: {
  componentName: 'MyComposition',    // React component name
  compositionId: 'MyComposition',    // MUST match Root.tsx id
  supportsFrameRange: true,
  supportsDimensions: true,
  defaultFps: 30,
  defaultDuration: 900,              // Frames (900 = 30 seconds at 30fps)
  outputFormat: 'mp4',
}
```

**Critical**: `compositionId` must match the `<Composition id="...">` in Root.tsx!

## Duration Strategy

```typescript
durationStrategy: {
  mode: 'match-audio',  // Calculate from voice audio duration
  minimumDuration: 15,  // Floor in seconds
  maximumDuration: 60,  // Ceiling in seconds
  defaultDuration: 30,  // Fallback if calculation fails
  padding: {
    before: 0,          // Seconds before content
    after: 2,           // Seconds after (for CTA)
  }
}
```

**Modes:**
- `'fixed'` - Use `defaultDuration` always
- `'match-audio'` - Calculate from total voice audio duration
- `'dynamic'` - Calculate from content (slides, dialogue lines)

## Settings

```typescript
settings: {
  defaultDuration: 30,
  supportedPlatforms: ['tiktok', 'instagram', 'youtube'],
  aspectRatio: '9:16',      // Vertical for TikTok/Reels
  resolution: '1080x1920',
  fps: 30,
  concurrencyLimit: 3,      // Max parallel videos in batch
}
```

## Full Example

See the Peter Griffin Explainer template for a complete reference:
`pipeline-backend/src/config/templates/peter-griffin-explainer.ts`
