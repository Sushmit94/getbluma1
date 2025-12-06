# textGeneration Service

Custom AI JSON generation with user-defined schema.

## Purpose

Generates structured JSON content using AI with flexible, user-defined output schemas.

## Enable

```typescript
requiredServices: {
  textGeneration: true,
}
```

## Configuration

```typescript
textConfig: {
  model: 'gemini-2.5-flash',
  systemPrompt: 'You are a content generator...',
  generationPrompt: 'Generate content about: {topic}',
  outputSchema: [
    { id: 'title', name: 'title', label: 'Title', type: 'text', required: true },
    { id: 'facts', name: 'facts', label: 'Facts', type: 'array', arrayLength: 5 },
  ],
  temperature: 0.7,
  maxTokens: 2000,
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `model` | string | AI model |
| `systemPrompt` | string | System context |
| `generationPrompt` | string | User prompt |
| `outputSchema` | array | Field definitions |
| `temperature` | number | Creativity (0-1) |
| `maxTokens` | number | Max output tokens |

### Output Schema Fields

```typescript
interface TextFieldDefinition {
  id: string;           // Unique field ID
  name: string;         // Field name in output
  label: string;        // Display label
  type: 'text' | 'number' | 'boolean' | 'array';
  required: boolean;
  description?: string;
  example?: string;     // Example to guide AI
  arrayLength?: number; // For array types
}
```

## Result Shape

```typescript
results.textGeneration = {
  title: 'How Cats Always Land on Their Feet',
  facts: [
    'Cats have a righting reflex',
    'They can rotate in mid-air',
    // ...
  ],
}
```

## Example Config

```typescript
textConfig: {
  model: 'gemini-2.5-flash',
  systemPrompt: 'You generate educational content in structured JSON format.',
  generationPrompt: `Generate 5 interesting facts about: {topic}

Return JSON with:
- title: Catchy title for the topic
- facts: Array of 5 interesting facts`,
  outputSchema: [
    {
      id: 'title',
      name: 'title',
      label: 'Title',
      type: 'text',
      required: true,
      example: 'How Cats Always Land on Their Feet',
    },
    {
      id: 'facts',
      name: 'facts',
      label: 'Facts',
      type: 'array',
      required: true,
      arrayLength: 5,
    },
  ],
  temperature: 0.7,
  maxTokens: 1500,
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  textGeneration: [],  // Usually runs first
}
```

## transformToRemotionProps

```typescript
const textResult = results.textGeneration;

return {
  title: textResult?.title || '',
  facts: textResult?.facts || [],
};
```

## vs scriptGeneration

| Feature | textGeneration | scriptGeneration |
|---------|---------------|------------------|
| Output | Flexible JSON schema | Dialogue format |
| Use case | Custom content | Character dialogue |
| Schema | User-defined | Fixed dialogue structure |
