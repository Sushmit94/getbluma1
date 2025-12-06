# pexelsImageRetrieval Service

Retrieve stock images from Pexels.

## Purpose

Fetches high-quality, royalty-free stock images from the Pexels library.

## Enable

```typescript
requiredServices: {
  pexelsImageRetrieval: true,
}
```

## Configuration

```typescript
pexelsConfig: {
  queries: [
    { query: 'business meeting', count: 5 },
    { query: 'office workspace', count: 3 },
  ],
  orientation: 'portrait',  // 'portrait' | 'landscape' | 'square'
  size: 'large',            // 'large' | 'medium' | 'small'
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `queries` | array | Search configurations |
| `queries[].query` | string | Search term |
| `queries[].count` | number | Images per query |
| `orientation` | string | Image orientation filter |
| `size` | string | Image size preference |

## Result Shape

```typescript
results.pexelsImageRetrieval = [
  {
    imageUrl: 'https://images.pexels.com/.../photo.jpeg',
    query: 'business meeting',
    width: 1920,
    height: 1080,
    photographer: 'John Doe',
    pexelsUrl: 'https://pexels.com/photo/...',
  },
]
```

## Example Config

```typescript
pexelsConfig: {
  queries: [
    { query: '{contextPrompt} professional', count: 5 },
  ],
  orientation: 'portrait',
  size: 'large',
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  pexelsImageRetrieval: [],  // Can run independently
}
```

## transformToRemotionProps

```typescript
const pexelsImages = results.pexelsImageRetrieval || [];

return {
  stockImages: pexelsImages.map(img => ({
    url: img.imageUrl,
    credit: img.photographer,
  })),
};
```

## vs pinterestSearch

| Feature | pexelsImageRetrieval | pinterestSearch |
|---------|---------------------|-----------------|
| Source | Pexels stock library | Pinterest pins |
| License | Royalty-free | Varies |
| Style | Professional stock | Aesthetic/curated |
| Use case | B2B, professional | Lifestyle, aesthetic |
