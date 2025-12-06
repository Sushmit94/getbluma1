# ugcVideoGeneration Service

HeyGen Avatar video generation with voice (UGC-style).

## Purpose

Creates UGC-style videos with HeyGen avatars that speak with ElevenLabs voice.

## Enable

```typescript
requiredServices: {
  ugcVideoGeneration: true,
}
```

## Configuration

```typescript
ugcVideoConfig: {
  imageUrl: 'https://...',          // Optional static avatar image
  enhanceImage: false,               // Use Enhancor.ai enhancement
  useSilence: false,                 // Use silence mode instead of voice
  silenceDuration: 10,               // Duration for silence mode
  heygenParams: {
    video_orientation: 'portrait',
    fit: 'cover',
    custom_motion_prompt: 'natural head movements and expressions',
    enhance_custom_motion_prompt: true,
  },
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `imageUrl` | string | Custom avatar image URL |
| `enhanceImage` | boolean | Enhance with Enhancor.ai |
| `useSilence` | boolean | Silence mode (no voice) |
| `silenceDuration` | number | Duration for silence (1-100s) |
| `heygenParams` | object | HeyGen-specific parameters |

### HeyGen Params

```typescript
heygenParams: {
  video_orientation: 'portrait',  // 'portrait' | 'landscape'
  fit: 'cover',                    // 'cover' | 'contain'
  custom_motion_prompt: '...',     // Motion instructions
  enhance_custom_motion_prompt: true,
}
```

## Result Shape

```typescript
results.ugcVideoGeneration = {
  videoUrl: 'https://s3.../ugc-video.mp4',
  duration: 25.3,
  status: 'completed',
}
```

## Example Config

```typescript
ugcVideoConfig: {
  enhanceImage: true,
  heygenParams: {
    video_orientation: 'portrait',
    fit: 'cover',
    custom_motion_prompt: 'natural conversation style, occasional hand gestures',
    enhance_custom_motion_prompt: true,
  },
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  ugcVideoGeneration: ['voiceGeneration', 'assetCollectionRetrieval'],
}
```

## transformToRemotionProps

```typescript
const ugcVideo = results.ugcVideoGeneration;

return {
  ugcVideoUrl: ugcVideo?.videoUrl || '',
  ugcDuration: ugcVideo?.duration || 0,
};
```

## vs heygenAvatarGeneration

| Feature | ugcVideoGeneration | heygenAvatarGeneration |
|---------|-------------------|------------------------|
| Voice | ElevenLabs | HeyGen or ElevenLabs |
| Complexity | Simpler | More options |
| Use case | Quick UGC | Full customization |
