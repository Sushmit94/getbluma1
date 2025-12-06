# captionGeneration Service

Generate social media captions with hashtags.

## Purpose

Creates engaging social media captions optimized for various platforms.

## Enable

```typescript
requiredServices: {
  captionGeneration: true,
}
```

## Configuration

```typescript
captionConfig: {
  prompt: 'Write a short, punchy TikTok caption for this topic: {contextPrompt}',
  includeHashtags: true,
  hashtagCount: 5,
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `prompt` | string | AI prompt for caption generation |
| `includeHashtags` | boolean | Whether to generate hashtags |
| `hashtagCount` | number | Number of hashtags (default: 5-8) |

## Result Shape

```typescript
results.captionGeneration = {
  caption: 'POV: You finally understand quantum physics 🤯',
  hashtags: ['#physics', '#learnontiktok', '#education', '#fyp', '#viral'],
}
```

## Example Config

```typescript
captionConfig: {
  prompt: `Write a short, punchy TikTok caption for a Peter Griffin explainer video.

Include:
- Hook with "Peter Griffin explains [topic]"
- Emoji usage (max 3)
- Question or engagement prompt

Keep it under 150 characters. Make it clickable.`,
  includeHashtags: true,
  hashtagCount: 5,
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  captionGeneration: ['scriptGeneration'],  // Needs context from script
}
```

## transformToRemotionProps

```typescript
// Caption is typically used for metadata, not Remotion props
// But can be included if showing caption in video

return {
  caption: results.captionGeneration?.caption || '',
  hashtags: results.captionGeneration?.hashtags || [],
};
```

## Use Cases

- **TikTok posts** - Short, engaging captions
- **Instagram Reels** - Platform-optimized text
- **YouTube Shorts** - Title and description
- **Social scheduling** - Pre-generated copy
