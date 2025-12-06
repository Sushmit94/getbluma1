# aiVideoGeneration Service

Generate AI video from text prompts (Sora, Runway, Kling).

## Purpose

Creates AI-generated video content directly from text prompts.

## Enable

```typescript
requiredServices: {
  aiVideoGeneration: true,
}
```

## Configuration

```typescript
aiVideoGenerationConfig: {
  model: 'sora-2-pro',                // AI model
  duration: 8,                         // Video duration (seconds)
  aspectRatio: '9:16',                 // Aspect ratio
  resolution: 'high',                  // 'standard' | 'high'
  promptSource: 'script',              // Where to get prompt
  customPrompt: '',                    // Direct prompt (if promptSource = 'custom')
  promptTemplate: 'Create a video: {script}',
  referenceImageSource: 'imageGeneration',
  brandMentionEnabled: false,
  seed: 12345,                         // Optional deterministic seed
  guidanceScale: 7.5,                  // Prompt adherence
  negativePrompt: 'blurry, low quality',
  timeout: 600000,
  retries: 3,
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `model` | string | AI video model |
| `duration` | number | Video duration (seconds) |
| `aspectRatio` | string | '16:9', '9:16', '1:1' |
| `resolution` | string | 'standard' or 'high' |
| `promptSource` | string | 'script', 'custom', etc. |
| `customPrompt` | string | Direct prompt text |
| `promptTemplate` | string | Template with placeholders |
| `referenceImageSource` | string | Source for reference images |
| `seed` | number | Deterministic seed |
| `guidanceScale` | number | Prompt adherence strength |
| `negativePrompt` | string | What to avoid |

### Supported Models

| Model | Provider | Duration | Notes |
|-------|----------|----------|-------|
| `sora-2-pro` | OpenAI | 4-20s | Highest quality |
| `runway-gen3` | Runway | 4-16s | Fast, good quality |
| `kling-v1` | Kling | 5-10s | Cost-effective |

## Result Shape

```typescript
results.aiVideoGeneration = {
  videoUrl: 'https://s3.../ai-video.mp4',
  duration: 8.0,
  model: 'sora-2-pro',
  prompt: '...',
}
```

## Example Config

```typescript
aiVideoGenerationConfig: {
  model: 'sora-2-pro',
  duration: 8,
  aspectRatio: '9:16',
  resolution: 'high',
  promptSource: 'script',
  promptTemplate: 'Create a cinematic video showing: {script}',
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  aiVideoGeneration: ['scriptGeneration'],
  // OR with reference images
  aiVideoGeneration: ['scriptGeneration', 'imageGeneration'],
}
```

## transformToRemotionProps

```typescript
const aiVideo = results.aiVideoGeneration;

return {
  aiVideoUrl: aiVideo?.videoUrl || '',
  aiVideoDuration: aiVideo?.duration || 0,
};
```

## Use Cases

- **Intro/outro videos** - Branded motion graphics
- **B-roll footage** - Dynamic background content
- **Scene visualization** - Script-to-video
- **Product demos** - AI-generated product videos
