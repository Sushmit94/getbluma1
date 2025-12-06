# heygenAvatarGeneration Service

Generate full talking avatar videos using HeyGen API v2.

## Purpose

Creates realistic talking avatar videos with custom voice and expressions.

## Enable

```typescript
requiredServices: {
  heygenAvatarGeneration: true,
}
```

## Configuration

```typescript
heygenAvatarConfig: {
  avatarId: 'heygen-avatar-id',       // HeyGen avatar ID
  quality: 'high',                     // 'low' | 'medium' | 'high'
  videoParams: {
    orientation: 'portrait',           // 'portrait' | 'landscape' | 'square'
    fit: 'cover',                      // 'cover' | 'contain' | 'crop' | 'pan'
    resolution: '1080p',               // '720p' | '1080p' | '4k'
  },
  background: {
    type: 'color',                     // 'color' | 'image' | 'video' | 'transparent'
    value: '#000000',                  // Hex color or URL
  },
  avatarStyle: {
    voice_id: 'heygen-voice-id',      // HeyGen voice (overrides ElevenLabs)
    emotion: 'neutral',                // 'neutral' | 'happy' | 'serious' | 'excited'
    gesture: 'natural',                // 'static' | 'natural' | 'expressive'
  },
  enhanceImage: true,
  customMotionPrompt: 'subtle head movements',
  testMode: false,
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `avatarId` | string | HeyGen avatar ID |
| `quality` | string | Video quality |
| `videoParams` | object | Video settings |
| `background` | object | Background configuration |
| `avatarStyle` | object | Avatar behavior |
| `enhanceImage` | boolean | Use Enhancor.ai |
| `customMotionPrompt` | string | Motion instructions |
| `testMode` | boolean | Fast test mode (watermarked) |

## Result Shape

```typescript
results.heygenAvatarGeneration = {
  videoUrl: 'https://s3.../avatar-video.mp4',
  duration: 30.5,
  avatarId: 'heygen-avatar-id',
  status: 'completed',
}
```

## Example Config

```typescript
heygenAvatarConfig: {
  quality: 'high',
  videoParams: {
    orientation: 'portrait',
    fit: 'cover',
    resolution: '1080p',
  },
  background: {
    type: 'transparent',
  },
  avatarStyle: {
    emotion: 'happy',
    gesture: 'natural',
  },
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  heygenAvatarGeneration: ['voiceGeneration', 'assetCollectionRetrieval'],
}
```

## transformToRemotionProps

```typescript
const avatarVideo = results.heygenAvatarGeneration;

return {
  avatarVideoUrl: avatarVideo?.videoUrl || '',
  avatarDuration: avatarVideo?.duration || 0,
};
```

## Use Cases

- **UGC-style content** - Talking head videos
- **Product explanations** - Avatar presenting products
- **Personalized messages** - Custom avatar videos
- **Educational content** - Avatar-led tutorials
