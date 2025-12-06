# bulkImageGeneration Service

Generate multiple AI images from an array of prompts.

## Purpose

Creates multiple images in batch, typically one per slide or scene.

## Enable

```typescript
requiredServices: {
  bulkImageGeneration: true,
}
```

## Configuration

Uses `imageConfigs` with multiple entries or a single entry that processes arrays:

```typescript
imageConfigs: [{
  nodeId: 'slide-images',
  model: 'dalle-3',
  promptField: 'imagePrompts',  // Array field in script results
  size: '1024x1792',
  quality: 'hd',
  count: 5,  // Number of images to generate
}]
```

### Config Options

Same as `imageGeneration`, but `promptField` points to an array.

| Option | Type | Description |
|--------|------|-------------|
| `nodeId` | string | Unique identifier |
| `model` | string | AI model |
| `promptField` | string | Array field containing prompts |
| `count` | number | Number of images |

## Result Shape

```typescript
results.imageGeneration = [
  { imageUrl: 'https://s3.../image1.png', prompt: 'Prompt 1', nodeId: 'slide-images' },
  { imageUrl: 'https://s3.../image2.png', prompt: 'Prompt 2', nodeId: 'slide-images' },
  { imageUrl: 'https://s3.../image3.png', prompt: 'Prompt 3', nodeId: 'slide-images' },
]
```

## Example Config

```typescript
// In script generation, return an array of prompts:
scriptConfig: {
  generationPrompt: `Generate content with 5 image prompts...
  Return: { "imagePrompts": ["prompt1", "prompt2", ...] }`,
}

// Then use bulkImageGeneration:
imageConfigs: [{
  nodeId: 'slide-images',
  model: 'dalle-3',
  promptField: 'imagePrompts',
  size: '1024x1792',
  quality: 'hd',
}]
```

## Common Dependencies

```typescript
serviceDependencies: {
  bulkImageGeneration: ['scriptGeneration'],  // Needs prompt array
}
```

## transformToRemotionProps

```typescript
const images = results.imageGeneration || [];
const slideImages = images.filter(img => img.nodeId === 'slide-images');

return {
  slides: slideImages.map((img, index) => ({
    imageUrl: img.imageUrl,
    index,
  })),
};
```
