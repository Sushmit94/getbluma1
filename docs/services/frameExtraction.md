# frameExtraction Service

Extract frames from video files.

## Purpose

Extracts individual frames from video for analysis or as still images.

## Enable

```typescript
requiredServices: {
  frameExtraction: true,
}
```

## Configuration

```typescript
frameExtractionConfig: {
  everyNthFrame: 30,                    // Extract every 30th frame
  totalFramesToExtract: 10,             // Total frames to extract
  // OR
  totalFramesToExtract: 'script-based', // Derive from script line count
  frameOffset: 15,                      // Offset from start
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `everyNthFrame` | number | Extract every Nth frame |
| `totalFramesToExtract` | number \| 'script-based' | Total frames or derive from script |
| `frameOffset` | number | Offset in frames |

## Result Shape

```typescript
results.frameExtraction = {
  frames: [
    { frameUrl: 'https://s3.../frame-001.png', frameNumber: 1, timestamp: 0.0 },
    { frameUrl: 'https://s3.../frame-031.png', frameNumber: 31, timestamp: 1.0 },
  ],
  sourceVideo: 'https://s3.../video.mp4',
  totalFrames: 10,
}
```

## Example Config

```typescript
frameExtractionConfig: {
  everyNthFrame: 30,        // One frame per second at 30fps
  totalFramesToExtract: 5,  // Extract 5 frames total
  frameOffset: 0,
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  frameExtraction: ['imageGeneration'],  // Extract from generated video
  // OR
  frameExtraction: ['assetCollectionRetrieval'],  // Extract from uploaded video
}
```

## transformToRemotionProps

```typescript
const extractedFrames = results.frameExtraction?.frames || [];

return {
  thumbnails: extractedFrames.map(f => ({
    url: f.frameUrl,
    timestamp: f.timestamp,
  })),
};
```

## Use Cases

- **Thumbnail generation** - Preview frames
- **Video analysis** - AI analysis of video content
- **Keyframe extraction** - Important moments
- **Transition points** - Scene detection
