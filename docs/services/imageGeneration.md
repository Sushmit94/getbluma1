# imageGeneration Service

Generate AI images using DALL-E 3, Seedream-4, or Nano Banana.

## Purpose

Creates AI-generated images from text prompts for visual content.

## Enable

```typescript
requiredServices: {
  imageGeneration: true,
}
```

## Configuration

```typescript
imageConfigs: [{
  nodeId: 'hero-image',
  model: 'dalle-3',           // AI model
  promptField: 'imagePrompt', // Field in script results for prompt
  staticPrompt: 'A beautiful sunset over mountains', // OR static prompt
  size: '1024x1024',
  quality: 'hd',
  style: 'vivid',
  parameters: {},             // Model-specific parameters
  referenceImageField: 'assetCollectionRetrieval',
  fallbackUrl: 'https://...',
  count: 1,
}]
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `nodeId` | string | Unique identifier for this image |
| `model` | string | AI model (see models below) |
| `promptField` | string | Field in results containing prompt |
| `staticPrompt` | string | Direct prompt text |
| `size` | string | Output dimensions |
| `quality` | string | 'standard' or 'hd' |
| `style` | string | 'vivid' or 'natural' |
| `parameters` | object | Model-specific parameters |
| `referenceImageField` | string | Source for reference images |
| `fallbackUrl` | string | Fallback image URL |

### Supported Models

| Model | Provider | Best For |
|-------|----------|----------|
| `dalle-3` | OpenAI | General purpose, high quality |
| `seedream-4` | Replicate | Artistic, stylized |
| `nano-banana` | Replicate | Fast, cost-effective |
| `nano-banana-pro` | Replicate | Higher quality Nano |
| `midjourney` | Midjourney | Artistic, detailed |

### Size Options

- `256x256` - Thumbnail
- `512x512` - Small
- `1024x1024` - Standard square
- `1024x1792` - Portrait (9:16)
- `1792x1024` - Landscape (16:9)
- `2432x1664` - Large landscape

## Result Shape

```typescript
results.imageGeneration = [
  {
    imageUrl: 'https://s3.../image.png',
    prompt: 'A beautiful sunset...',
    nodeId: 'hero-image',
  }
]
```

## Example Config

```typescript
imageConfigs: [{
  nodeId: 'hero-image',
  model: 'dalle-3',
  staticPrompt: 'A professional product shot, white background, studio lighting',
  size: '1024x1024',
  quality: 'hd',
  style: 'natural',
}]
```

## Common Dependencies

```typescript
serviceDependencies: {
  imageGeneration: ['scriptGeneration'],  // If using promptField
  // OR no dependencies if using staticPrompt
}
```

## transformToRemotionProps

```typescript
const images = results.imageGeneration || [];

// Find image by nodeId
const heroImage = images.find(img => img.nodeId === 'hero-image');

return {
  heroImageUrl: heroImage?.imageUrl || '',
};
```

## With Reference Images

For character consistency, use `referenceImageField`:

```typescript
imageConfigs: [{
  nodeId: 'scene-image',
  model: 'nano-banana-pro',
  promptField: 'scenePrompt',
  referenceImageField: 'assetCollectionRetrieval',  // Use collection as reference
  useFirstReferenceOnly: true,
}]
```
