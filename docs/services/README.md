# Service Orchestration

Bluma uses a **DAG-based execution model** for backend services. Services run in parallel by default, with dependencies enforcing execution order.

## How It Works

```
┌──────────────────┐
│ Script/Text Gen  │─────┬──────────────────────────┐
└──────────────────┘     │                          │
                         ▼                          ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ Voice Generation │  │  GIF Generation  │  │ Image Generation │
└──────────────────┘  └──────────────────┘  └──────────────────┘
         │                    │                     │
         ▼                    │                     ▼
┌──────────────────┐          │            ┌──────────────────┐
│Background Process│          │            │ Image-to-Video   │
└──────────────────┘          │            └──────────────────┘
         │                    │                     │
         └────────────────────┴─────────────────────┘
                              │
                              ▼
                     ┌──────────────────┐
                     │  Remotion Render │
                     └──────────────────┘
```

## Configuration

### Enable Services

```typescript
requiredServices: {
  scriptGeneration: true,
  voiceGeneration: true,
  gifGeneration: true,
  backgroundProcessing: true,
  remotionRender: true,
}
```

### Define Dependencies

```typescript
serviceDependencies: {
  voiceGeneration: ['scriptGeneration'],
  gifGeneration: ['scriptGeneration'],
  backgroundProcessing: ['voiceGeneration'],
  remotionRender: ['voiceGeneration', 'gifGeneration', 'backgroundProcessing'],
}
```

## All Available Services

### AI Generation Services

| Service | Purpose | Documentation |
|---------|---------|---------------|
| `scriptGeneration` | AI script/dialogue (Gemini, Claude) | [scriptGeneration.md](scriptGeneration.md) |
| `textGeneration` | Custom AI JSON with user schema | [textGeneration.md](textGeneration.md) |
| `captionGeneration` | Social media captions with hashtags | [captionGeneration.md](captionGeneration.md) |

### Voice Services

| Service | Purpose | Documentation |
|---------|---------|---------------|
| `voiceGeneration` | Text-to-speech (ElevenLabs) | [voiceGeneration.md](voiceGeneration.md) |

### Image Services

| Service | Purpose | Documentation |
|---------|---------|---------------|
| `imageGeneration` | AI images (DALL-E 3, Seedream-4, Nano Banana) | [imageGeneration.md](imageGeneration.md) |
| `bulkImageGeneration` | Multiple images from prompt array | [bulkImageGeneration.md](bulkImageGeneration.md) |
| `imagePromptGeneration` | Generate prompts for image gen | [imagePromptGeneration.md](imagePromptGeneration.md) |
| `pinterestSearch` | Search Pinterest for images | [pinterestSearch.md](pinterestSearch.md) |
| `pexelsImageRetrieval` | Stock images from Pexels | [pexelsImageRetrieval.md](pexelsImageRetrieval.md) |
| `assetCollectionRetrieval` | Fetch from pre-approved asset pools | [assetCollectionRetrieval.md](assetCollectionRetrieval.md) |

### Video Services

| Service | Purpose | Documentation |
|---------|---------|---------------|
| `backgroundProcessing` | Background video (Minecraft, Roblox, etc.) | [backgroundProcessing.md](backgroundProcessing.md) |
| `imageToVideoGeneration` | Image→Video (Veo 3, Sora 2, Hailuo, Kling) | [imageToVideoGeneration.md](imageToVideoGeneration.md) |
| `aiVideoGeneration` | AI video from text prompt | [aiVideoGeneration.md](aiVideoGeneration.md) |
| `heygenAvatarGeneration` | HeyGen talking avatar video | [heygenAvatarGeneration.md](heygenAvatarGeneration.md) |
| `ugcVideoGeneration` | HeyGen Avatar with voice | [ugcVideoGeneration.md](ugcVideoGeneration.md) |

### Utility Services

| Service | Purpose | Documentation |
|---------|---------|---------------|
| `gifGeneration` | Search/download GIFs (Giphy) | [gifGeneration.md](gifGeneration.md) |
| `frameExtraction` | Extract frames from video | [frameExtraction.md](frameExtraction.md) |

## Common Dependency Patterns

### Dialogue Video (Script → Voice → Background)
```typescript
serviceDependencies: {
  voiceGeneration: ['scriptGeneration'],
  gifGeneration: ['scriptGeneration'],
  backgroundProcessing: ['voiceGeneration'],
  remotionRender: ['voiceGeneration', 'gifGeneration', 'backgroundProcessing'],
}
```

### Image Slideshow (Images + Caption in parallel)
```typescript
serviceDependencies: {
  // No dependencies - run in parallel for speed
  remotionRender: ['pinterestSearch', 'captionGeneration'],
}
```

### AI Video with Narration
```typescript
serviceDependencies: {
  voiceGeneration: ['scriptGeneration'],
  imageGeneration: ['scriptGeneration'],
  imageToVideoGeneration: ['imageGeneration'],
  remotionRender: ['voiceGeneration', 'imageToVideoGeneration'],
}
```

## Service Timeout & Retry

Each service can have custom timeout and retry settings:

```typescript
serviceConfigs: {
  scriptGeneration: {
    timeout: 45000,
    retries: 2,
    retryDelay: 1500,
    priority: 'high',
  },
  voiceGeneration: {
    timeout: 60000,
    retries: 2,
    retryDelay: 2000,
    priority: 'high',
  },
}
```
