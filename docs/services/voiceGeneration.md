# voiceGeneration Service

Text-to-speech generation via ElevenLabs with per-character voices.

## Purpose

Converts text (from script) to audio files, supporting multiple characters with distinct voices.

## Enable

```typescript
requiredServices: {
  voiceGeneration: true,
}
```

## Configuration

```typescript
voiceConfig: {
  characters: [
    { name: 'Peter', role: 'primary', description: 'Well-meaning dad' },
    { name: 'Brian', role: 'primary', description: 'Intellectual dog' },
  ],
  voiceSettings: {
    'Peter': {
      voiceId: 'MaUDp7m52DzmvEzwHSy7',
      voiceName: 'Peter Griffin',
      settings: {
        stability: 0.6,
        similarityBoost: 0.8,
        style: 0.2,
        useSpeakerBoost: true,
      }
    },
    'Brian': {
      voiceId: 'Wx3JTl0lWqUSQ2fVZwL5',
      voiceName: 'Brian Griffin',
      settings: {
        stability: 0.5,
        similarityBoost: 0.85,
      }
    },
  },
  defaultVoice: 'Peter',
  removeAsterisks: true,
  audioFormat: 'mp3',
  sampleRate: 44100,
  excludeFromVoice: ['narrator'],
  skipWhisperTranscription: false,
  expandAbbreviations: true,
}
```

### Config Options

| Option | Type | Description |
|--------|------|-------------|
| `characters` | array | Character definitions |
| `voiceSettings` | object | Per-character ElevenLabs settings |
| `defaultVoice` | string | Fallback voice name |
| `removeAsterisks` | boolean | Strip *action* markers |
| `audioFormat` | string | 'mp3' or 'wav' |
| `sampleRate` | number | Audio sample rate |
| `excludeFromVoice` | string[] | Characters to skip |
| `expandAbbreviations` | boolean | Expand "fr" → "for real" etc |

## Result Shape

```typescript
results.voiceGeneration = [
  {
    audioUrl: 'https://s3.../audio1.mp3',
    duration: 3.5,  // seconds
    speaker: 'Peter',
    text: 'Hey Brian...',
    voiceScripts: [
      { audioUrl: '...', duration: 3.5, text: 'Hey Brian...' }
    ],
    audioTimings: [
      {
        words: [
          { word: 'Hey', start: 0, end: 0.3 },
          { word: 'Brian', start: 0.35, end: 0.8 },
        ]
      }
    ],
  },
]
```

## Example Config

```typescript
voiceConfig: {
  characters: [
    { name: 'Peter', role: 'primary', description: 'Well-meaning but clueless dad' },
    { name: 'Brian', role: 'primary', description: 'Intellectual pretentious dog' },
  ],
  voiceSettings: {
    'Peter': {
      voiceId: 'MaUDp7m52DzmvEzwHSy7',
      settings: { stability: 0.6, similarityBoost: 0.8 }
    },
    'Brian': {
      voiceId: 'Wx3JTl0lWqUSQ2fVZwL5',
      settings: { stability: 0.5, similarityBoost: 0.85 }
    },
  },
  defaultVoice: 'Peter',
  removeAsterisks: true,
  audioFormat: 'mp3',
}
```

## Common Dependencies

```typescript
serviceDependencies: {
  voiceGeneration: ['scriptGeneration'],  // Needs dialogue text
}
```

## transformToRemotionProps

```typescript
const audioFiles = Array.isArray(results.voiceGeneration)
  ? results.voiceGeneration
  : [results.voiceGeneration];

const voiceScripts = audioFiles.flatMap(f => f.voiceScripts || []);
const audioTimings = audioFiles[0]?.audioTimings || [];

// Calculate total duration
const totalDuration = voiceScripts.reduce((sum, v) => sum + (v.duration || 0), 0);

// Map to dialogue
dialogue.map((line, index) => ({
  ...line,
  audioUrl: voiceScripts[index]?.audioUrl || '',
  duration: voiceScripts[index]?.duration || 3,
  audioTimings: audioTimings[index],
}));
```
