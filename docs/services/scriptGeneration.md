# scriptGeneration Service

Generate AI scripts/dialogue using Gemini or Claude.

## Purpose

Creates structured dialogue or script content for video templates using AI language models.

## Enable

```typescript
requiredServices: {
  scriptGeneration: true,
}
```

## Configuration

```typescript
scriptConfig: {
  systemPrompt: 'You are a scriptwriter for TikTok content...',
  generationPrompt: 'Create a dialogue about: {topic}\n\nReturn JSON:\n{"dialogue": [...]}',
  model: 'gemini-2.5-flash',  // 'gemini' | 'gemini-2.5-flash' | 'gemini-1.5-flash' | 'claude'
  maxTokens: 2000,
  temperature: 0.7,
  count: 8,                   // Optional: Fixed dialogue line count
  countRange: { min: 7, max: 9 },  // Optional: Variable count range
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `systemPrompt` | string | System context for AI model |
| `generationPrompt` | string | User prompt (use `{topic}` placeholder) |
| `model` | string | AI model to use |
| `maxTokens` | number | Max output tokens |
| `temperature` | number | Creativity (0-1) |
| `count` | number | Fixed number of dialogue lines |
| `countRange` | object | Variable line count range |

## Result Shape

```typescript
results.scriptGeneration = {
  scripts: [{
    dialogue: [
      { character: 'Peter', line: 'Hey Brian, did you know...' },
      { character: 'Brian', line: 'Actually Peter, that is not correct.' },
    ],
    // Additional fields from your prompt schema
  }],
  rawOutput: '...'  // Raw AI response
}
```

## Example Config

```typescript
scriptConfig: {
  systemPrompt: `You are a scriptwriter for Peter Griffin educational TikTok content.
- Peter: Well-meaning but clueless dad
- Brian: Intellectual dog who corrects Peter
- 7-9 lines of dialogue, 5 seconds each`,

  generationPrompt: `Create a 35-45 second Peter Griffin dialogue explaining: {topic}

Return JSON:
{
  "dialogue": [
    {"character": "Peter", "line": "First line (~5 seconds)"},
    {"character": "Brian", "line": "Brian's response (~5 seconds)"}
  ]
}`,

  model: 'gemini',
  maxTokens: 2500,
  temperature: 0.7,
}
```

## Common Dependencies

- **Depends on**: Nothing (usually runs first)
- **Depended by**: `voiceGeneration`, `gifGeneration`, `captionGeneration`

## transformToRemotionProps

```typescript
const scriptData = results.scriptGeneration?.scripts?.[0];
const dialogue = scriptData?.dialogue || [];

dialogue.map(line => ({
  speaker: line.character,
  text: line.line,
}));
```
