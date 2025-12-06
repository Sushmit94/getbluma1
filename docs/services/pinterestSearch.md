# pinterestSearch Service

Search Pinterest for aesthetic images.

## Purpose

Finds high-quality aesthetic images from Pinterest for slideshows and visual content.

## Enable

```typescript
requiredServices: {
  pinterestSearch: true,
}
```

## Configuration

```typescript
pinterestSearchConfig: {
  searches: [
    { query: 'aesthetic bedroom', count: 10 },
    { query: 'cozy minimalist', count: 5 },
  ],
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `searches` | array | Array of search configurations |
| `searches[].query` | string | Search query (supports `{contextPrompt}` placeholder) |
| `searches[].count` | number | Number of images to download |

## Result Shape

```typescript
results.pinterestSearch = [
  {
    imageUrl: 'https://cloudfront.../pinterest-image.jpg',
    query: 'aesthetic bedroom',
    width: 736,
    height: 1104,
    originalUrl: 'https://pinterest.com/...',
  },
]
```

## Example Config

```typescript
pinterestSearchConfig: {
  searches: [
    { query: '{contextPrompt} aesthetic', count: 8 },  // Uses user's topic
    { query: 'minimalist lifestyle', count: 4 },
  ],
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  // Can run independently (no dependencies)
  pinterestSearch: [],

  // OR depend on script for dynamic queries
  pinterestSearch: ['scriptGeneration'],
}
```

## transformToRemotionProps

```typescript
const pinterestImages = results.pinterestSearch || [];

return {
  slides: pinterestImages.map(img => ({
    imageUrl: img.imageUrl,
    width: img.width,
    height: img.height,
  })),
};
```

## Use Cases

- **Aesthetic slideshows** - Curated visual content
- **Mood boards** - Inspiration compilations
- **Background images** - Visual accompaniment to text
- **Product styling** - Lifestyle imagery
