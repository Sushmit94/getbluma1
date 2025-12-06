# imagePromptGeneration Service

Generate enhanced prompts for image generation.

## Purpose

Creates optimized image prompts from context, improving AI image generation quality.

## Enable

```typescript
requiredServices: {
  imagePromptGeneration: true,
}
```

## Configuration

```typescript
imagePromptConfig: {
  enabled: true,
  prompts: 'A hero image showing...',  // Single prompt
  // OR
  prompts: ['Prompt 1', 'Prompt 2'],   // Array of prompts
  mode: 'single',                       // 'single' | 'per-line'
  scriptNodeId: 'main-script',         // For per-line mode
  promptTemplate: 'Generate an image showing: {line}',
  generationRules: {
    style: 'soft painterly illustration',
    mustInclude: ['vibrant colors', 'high detail'],
    mustAvoid: ['text', 'borders', 'watermarks'],
  },
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `enabled` | boolean | Enable prompt generation |
| `prompts` | string \| string[] | Base prompts |
| `mode` | string | 'single' or 'per-line' |
| `scriptNodeId` | string | Script node for per-line mode |
| `promptTemplate` | string | Template for per-line prompts |
| `generationRules` | object | Style and content rules |

### Generation Rules

```typescript
generationRules: {
  style: 'soft painterly illustration',
  mustInclude: ['vibrant colors'],
  mustAvoid: ['text', 'watermarks'],
}
```

## Result Shape

```typescript
results.imagePromptGeneration = {
  enhancedPrompts: [
    'A soft painterly illustration of a cozy bedroom...',
    'A vibrant, highly detailed scene showing...',
  ],
}
```

## Example Config

```typescript
imagePromptConfig: {
  enabled: true,
  mode: 'per-line',
  scriptNodeId: 'main-script',
  promptTemplate: 'Create a visual representation of: {line}',
  generationRules: {
    style: 'modern digital art, trending on artstation',
    mustInclude: ['cinematic lighting', '8k quality'],
    mustAvoid: ['text', 'logos', 'watermarks'],
  },
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  imagePromptGeneration: ['scriptGeneration'],  // Needs script content
  imageGeneration: ['imagePromptGeneration'],    // Image gen uses enhanced prompts
}
```

## transformToRemotionProps

Usually not directly used - prompts flow to imageGeneration service.

```typescript
// imagePromptGeneration results feed into imageGeneration
// The enhanced prompts are used automatically
```

## Use Cases

- **Prompt enhancement** - Improve basic prompts
- **Style consistency** - Apply uniform visual style
- **Per-slide images** - Generate unique image for each slide
