# imageToVideoGeneration Service

Convert static images into videos using AI (Veo 3, Sora 2, Hailuo, Kling).

## Purpose

Transforms AI-generated or uploaded images into cinematic video clips with motion.

## Enable

```typescript
requiredServices: {
  imageToVideoGeneration: true,
}
```

## Configuration

```typescript
imageToVideoConfig: {
  model: 'veo-3',                     // AI model
  imageSource: 'imageGeneration',     // Source of input image
  customImageUrl: 'https://...',      // Direct URL (if imageSource = 'custom')
  imageNodeId: 'hero-image',          // Which image node to use
  duration: 5,                        // Video duration in seconds
  resolution: '1080p',
  aspectRatio: '9:16',
  promptSource: 'script',             // Where to get motion prompt
  customPrompt: '',                   // Direct prompt (if promptSource = 'custom')
  promptTemplate: 'She {action}...',  // Template string
  motionIntensity: 'medium',
  cameraMovement: 'cinematic',
  timeout: 600000,
  retries: 2,
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `model` | string | AI model (see models below) |
| `imageSource` | string | 'imageGeneration', 'assetCollectionRetrieval', 'custom' |
| `customImageUrl` | string | Direct image URL |
| `imageNodeId` | string | Which image generation node |
| `duration` | number | Video duration (seconds) |
| `resolution` | string | '1080p', '720p', '480p' |
| `aspectRatio` | string | '9:16', '16:9', '1:1' |
| `promptSource` | string | 'script', 'custom', 'imagePromptGeneration' |
| `motionIntensity` | string | 'low', 'medium', 'high' |
| `cameraMovement` | string | 'static', 'subtle', 'dynamic', 'cinematic' |

### Supported Models

| Model | Provider | Duration | Quality |
|-------|----------|----------|---------|
| `veo-3` | Google | 5-8s | Highest |
| `sora-2-pro` | OpenAI | 4-20s | High |
| `sora-2` | OpenAI | 4-10s | Good |
| `hailuo-2.3` | Hailuo | 5s | High |
| `kling-v1` | Kling | 5-10s | Good |
| `kling-v1.6` | Kling | 5-10s | Better |

## Result Shape

```typescript
results.imageToVideoGeneration = {
  videoUrl: 'https://s3.../video.mp4',
  duration: 5.2,
}
```

## Example Config

```typescript
imageToVideoConfig: {
  model: 'veo-3',
  imageSource: 'imageGeneration',
  imageNodeId: 'hero-image',
  duration: 5,
  aspectRatio: '9:16',
  promptSource: 'script',
  motionIntensity: 'medium',
  cameraMovement: 'cinematic',
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  imageToVideoGeneration: ['imageGeneration'],  // Needs source image
}
```

## transformToRemotionProps

```typescript
const videoResult = results.imageToVideoGeneration;

return {
  cinemaVideo: videoResult?.videoUrl || '',
  videoDuration: videoResult?.duration || 5,
};
```

## Use Cases

- **Product reveals** - Animate product images
- **Cinematic intros** - Add motion to title cards
- **AI B-roll** - Generate dynamic background footage
- **Character animation** - Bring static characters to life
