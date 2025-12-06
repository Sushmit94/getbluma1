# backgroundProcessing Service

Select and trim background video (Minecraft parkour, Roblox, ASMR, etc.).

## Purpose

Provides engaging background video content that matches the audio duration.

## Enable

```typescript
requiredServices: {
  backgroundProcessing: true,
}
```

## Configuration

```typescript
backgroundProcessingConfig: {
  videoCategory: 'minecraft',  // Category of background video
  durationMode: 'match-audio', // Duration calculation mode
  duration: 30,                // Duration in seconds (for 'fixed' mode)
  randomStart: true,           // Random start point in source video
  outputFormat: 'mp4',
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `videoCategory` | string | Video type (see categories below) |
| `durationMode` | string | 'fixed' or 'match-audio' |
| `duration` | number | Fixed duration in seconds |
| `randomStart` | boolean | Random start point in source |
| `outputFormat` | string | 'mp4' or 'webm' |

### Video Categories

| Category | Content |
|----------|---------|
| `minecraft` | Minecraft parkour/gameplay |
| `roblox` | Roblox gameplay |
| `satisfying` | Satisfying/ASMR clips |
| `parkour` | Parkour/action clips |
| `asmr` | ASMR/relaxing content |
| `gaming` | General gaming footage |
| `mixed` | Random mix of above |

## Result Shape

```typescript
results.backgroundProcessing = {
  videoUrl: 'https://s3.../background.mp4',
  duration: 35.2,
  format: 'mp4',
}
```

## Example Config

```typescript
backgroundProcessingConfig: {
  videoCategory: 'minecraft',
  durationMode: 'match-audio',  // Match to voice audio duration
  randomStart: true,
  outputFormat: 'mp4',
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  // Depends on voiceGeneration to know audio duration
  backgroundProcessing: ['voiceGeneration'],
}
```

## transformToRemotionProps

```typescript
const backgroundVideo = results.backgroundProcessing?.videoUrl || '';

return {
  backgroundVideo,
  // ... other props
};
```

## Usage in Remotion Component

```tsx
import { Video, AbsoluteFill } from 'remotion';

export const MyComposition = ({ backgroundVideo }) => {
  return (
    <AbsoluteFill>
      {backgroundVideo && (
        <Video
          src={backgroundVideo}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}
      {/* Content on top of background */}
    </AbsoluteFill>
  );
};
```
