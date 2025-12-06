# transformToRemotionProps Guide

The `transformToRemotionProps` function maps service results to your Remotion component props.

## Function Signature

```typescript
transformToRemotionProps: (results: ServiceResults, inputs?: any) => YourProps
```

- **`results`**: Object containing all service outputs
- **`inputs`**: User inputs and frontend configuration
- **Returns**: Props object matching your Zod schema

## Basic Example

```typescript
transformToRemotionProps: (results, inputs) => {
  const fps = 30;

  // 1. Extract script data
  const scriptData = results.scriptGeneration?.scripts?.[0];
  const dialogue = scriptData?.dialogue || [];

  // 2. Get voice audio
  const audioFiles = Array.isArray(results.voiceGeneration)
    ? results.voiceGeneration
    : [results.voiceGeneration];
  const voiceScripts = audioFiles.flatMap(f => f.voiceScripts || []);

  // 3. Calculate duration
  const totalDuration = voiceScripts.reduce((sum, v) => sum + (v.duration || 0), 0);
  const durationInFrames = Math.ceil(totalDuration * fps);

  // 4. Return props matching your Zod schema
  return {
    dialogue,
    backgroundVideo: results.backgroundProcessing?.videoUrl,
    durationInFrames,
  };
}
```

## Service Results Reference

### scriptGeneration
```typescript
results.scriptGeneration = {
  scripts: [{
    dialogue: [
      { character: 'Peter', line: 'Hey Brian...' },
      { character: 'Brian', line: 'What now Peter?' },
    ]
  }],
  rawOutput: '...'
}
```

### voiceGeneration
```typescript
results.voiceGeneration = [
  {
    audioUrl: 'https://s3.../audio.mp3',
    duration: 3.5,
    speaker: 'Peter',
    voiceScripts: [{ audioUrl, duration, text }],
    audioTimings: [{ words: [{ word: 'Hey', start: 0, end: 0.3 }] }],
  }
]
```

### gifGeneration
```typescript
results.gifGeneration = [
  {
    gifs: [{ s3Location: 's3://bucket/gif.gif', url: '...', width: 480, height: 270 }],
    searchTerm: 'confused reaction',
    dialogueIndices: [0, 1],  // Which dialogue lines this GIF maps to
  }
]
```

### backgroundProcessing
```typescript
results.backgroundProcessing = {
  videoUrl: 'https://s3.../background.mp4',
  duration: 35.2,
}
```

### imageGeneration
```typescript
results.imageGeneration = [
  {
    imageUrl: 'https://s3.../image.png',
    prompt: '...',
    nodeId: 'hero-image',
  }
]
```

## Complete Dialogue Video Example

```typescript
transformToRemotionProps: (results: ServiceResults, inputs?: any) => {
  const fps = 30;

  // 1. Validate required services
  if (!results.scriptGeneration) {
    throw new Error('scriptGeneration results required');
  }
  if (!results.voiceGeneration) {
    throw new Error('voiceGeneration results required');
  }

  // 2. Extract dialogue from script
  const scriptData = results.scriptGeneration?.scripts?.[0];
  const dialogue = scriptData?.dialogue || [];

  // 3. Extract voice audio
  const audioFiles = Array.isArray(results.voiceGeneration)
    ? results.voiceGeneration
    : [results.voiceGeneration];
  const voiceScripts = audioFiles.flatMap(f => f.voiceScripts || []);
  const audioTimings = audioFiles[0]?.audioTimings || [];

  // 4. Extract GIF mappings
  const gifResults = results.gifGeneration || [];
  const gifMappings = gifResults.map(r => ({
    gifUrl: r.gifs?.[0]?.url,
    dialogueIndices: r.dialogueIndices || [],
  }));

  // 5. Build dialogue with timing
  let cumulativeTime = 0;
  const dialogueWithTiming = dialogue.map((line, index) => {
    const voiceScript = voiceScripts[index];
    const duration = voiceScript?.duration || 3;
    const startTime = cumulativeTime;
    cumulativeTime += duration;

    // Find GIF for this line
    let memeUrl = null;
    gifMappings.forEach(({ gifUrl, dialogueIndices }) => {
      if (dialogueIndices.includes(index)) {
        memeUrl = gifUrl;
      }
    });

    return {
      speaker: line.character,
      text: line.line,
      audioUrl: voiceScript?.audioUrl || '',
      duration,
      memeUrl,
      audioTimings: audioTimings[index],
      timing: {
        start: Math.floor(startTime * fps),
        duration: Math.ceil(duration * fps),
      },
    };
  });

  // 6. Calculate total duration
  const totalDurationFrames = Math.ceil(cumulativeTime * fps);

  // 7. Return props
  return {
    dialogue: dialogueWithTiming,
    backgroundVideo: results.backgroundProcessing?.videoUrl,
    durationInFrames: totalDurationFrames,
  };
}
```

## Key Patterns

### Handle Missing Results
```typescript
const backgroundVideo = results.backgroundProcessing?.videoUrl || '';
const dialogue = results.scriptGeneration?.scripts?.[0]?.dialogue || [];
```

### Calculate Duration from Audio
```typescript
const totalSeconds = voiceScripts.reduce((sum, v) => sum + (v.duration || 0), 0);
const durationInFrames = Math.ceil(totalSeconds * fps);
```

### Convert S3 to HTTPS URL
```typescript
// S3 URL: s3://bucket/path/file.gif
const s3Parts = gif.s3Location.replace('s3://', '').split('/');
const bucket = s3Parts[0];
const path = s3Parts.slice(1).join('/');
const httpsUrl = `https://${bucket}.s3.amazonaws.com/${path}`;
```

### Use User Inputs
```typescript
return {
  textColor: inputs?.textColorPrimary || '#FFFFFF',
  ctaText: inputs?.ctaText || '',
};
```

## Error Handling

Always validate required services:

```typescript
if (!results.scriptGeneration) {
  throw new Error('MyTemplate requires scriptGeneration results');
}
if (!results.voiceGeneration) {
  throw new Error('MyTemplate requires voiceGeneration results');
}
```

Throwing errors prevents silent failures and makes debugging easier.
