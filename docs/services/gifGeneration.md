# gifGeneration Service

Search and download GIFs from Giphy based on dialogue/keywords.

## Purpose

Finds relevant reaction GIFs that match dialogue lines for meme-style content.

## Enable

```typescript
requiredServices: {
  gifGeneration: true,
}
```

## Configuration

```typescript
gifConfig: {
  count: 5,                     // Number of GIFs to fetch
  selectionMode: 'random',      // 'random' | 'custom'
  customLineIndices: [0, 2, 4], // If 'custom', which dialogue lines get GIFs
  searchTermPrompt: '...',      // Optional custom AI prompt for search term extraction
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `count` | number | Number of GIFs to search for |
| `selectionMode` | string | 'random' or 'custom' line selection |
| `customLineIndices` | number[] | Which dialogue lines get GIFs (for 'custom') |
| `searchTermPrompt` | string | Custom AI prompt for search term extraction |

## Result Shape

```typescript
results.gifGeneration = [
  {
    gifs: [
      {
        s3Location: 's3://bluma-gifs/abc123.gif',
        url: 'https://giphy.com/...',
        width: 480,
        height: 270,
      }
    ],
    searchTerm: 'confused reaction',
    dialogueIndices: [0, 1],  // Which dialogue lines this GIF maps to
  },
]
```

## Example Config

```typescript
gifConfig: {
  count: 7,                // Generate 7 GIFs for 7-9 line dialogue
  selectionMode: 'random', // Random line selection
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  gifGeneration: ['scriptGeneration'],  // Needs dialogue for search terms
}
```

## transformToRemotionProps

```typescript
const gifResults = results.gifGeneration || [];

// Create GIF mappings
const gifMappings = gifResults.map(result => {
  // Convert S3 URL to HTTPS
  const s3Parts = result.gifs[0]?.s3Location.replace('s3://', '').split('/');
  const bucket = s3Parts[0];
  const path = s3Parts.slice(1).join('/');
  const gifUrl = `https://${bucket}.s3.amazonaws.com/${path}`;

  return {
    gifUrl,
    dialogueIndices: result.dialogueIndices || [],
  };
});

// Assign GIFs to dialogue lines
dialogue.map((line, index) => {
  let memeUrl = null;
  gifMappings.forEach(({ gifUrl, dialogueIndices }) => {
    if (dialogueIndices.includes(index)) {
      memeUrl = gifUrl;
    }
  });
  return { ...line, memeUrl };
});
```

## S3 URL Conversion

GIF results use S3 URLs. Convert to HTTPS for Remotion:

```typescript
// Input: s3://bluma-gifs/abc/def.gif
// Output: https://bluma-gifs.s3.amazonaws.com/abc/def.gif

const s3Parts = gif.s3Location.replace('s3://', '').split('/');
const bucket = s3Parts[0];
const path = s3Parts.slice(1).join('/');
const httpsUrl = `https://${bucket}.s3.amazonaws.com/${path}`;
```
