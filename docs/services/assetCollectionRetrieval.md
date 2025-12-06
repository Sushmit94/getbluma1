# assetCollectionRetrieval Service

Fetch assets from pre-approved user collections.

## Purpose

Retrieves images, videos, or other assets from user-curated collections in the Bluma asset pool.

## Enable

```typescript
requiredServices: {
  assetCollectionRetrieval: true,
}
```

## Configuration

```typescript
assetCollectionConfig: {
  collections: [
    { collectionId: 'uuid-1', count: 1 },           // Fetch 1 asset from collection 1
    { collectionId: 'uuid-2', count: 3, analyzeCount: 2 },  // Fetch 3, analyze 2
  ],
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `collections` | array | Collection configurations |
| `collections[].collectionId` | string | Collection UUID |
| `collections[].count` | number | Number of assets to retrieve |
| `collections[].analyzeCount` | number | How many to send for AI analysis |

## Result Shape

```typescript
results.assetCollectionRetrieval = {
  'collection-uuid-1': [
    {
      id: 'asset-uuid',
      cloudfront_url: 'https://cloudfront.../image.png',
      s3_key: 'assets/...',
      file_type: 'image/png',
      metadata: { width: 1024, height: 1024 },
    }
  ],
  'collection-uuid-2': [
    // ... assets from collection 2
  ],
}
```

## Example Config

```typescript
assetCollectionConfig: {
  collections: [
    {
      collectionId: '1f7a2177-34dc-4161-876d-34fd2907859f',  // Peter Griffin images
      count: 1,
    },
    {
      collectionId: '8a36a03c-673d-4a3f-b8f7-6b206334e15b',  // Brian Griffin images
      count: 1,
    },
  ],
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  // Usually no dependencies - can run in parallel
  assetCollectionRetrieval: [],
}
```

## transformToRemotionProps

```typescript
const collections = results.assetCollectionRetrieval || {};

// Get assets from specific collection
const peterCollectionId = inputs?.peterImageCollectionId;
const peterAssets = collections[peterCollectionId] || [];
const peterImageUrl = peterAssets[0]?.cloudfront_url || 'default/peter.png';

return {
  characterAssets: {
    Peter: peterImageUrl,
    Brian: collections[inputs?.brianImageCollectionId]?.[0]?.cloudfront_url || 'default/brian.png',
  },
};
```

## Use Cases

- **Character images** - Consistent character appearances
- **Brand assets** - Logos, product images
- **Background images** - Pre-approved backgrounds
- **Reference images** - For AI image generation
