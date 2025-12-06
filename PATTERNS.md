# Bluma Composition Patterns

This guide covers the critical patterns for Bluma-compatible Remotion compositions.

## Critical Rules

### 1. Spring Animations - ALWAYS Pass FPS

```typescript
// ✅ CORRECT
const { fps } = useVideoConfig();
const scale = spring({ frame, fps, from: 0, to: 1, config: { damping: 10 } });

// ❌ WRONG - Will crash or behave unexpectedly!
const scale = spring({ frame, from: 0, to: 1, config: { damping: 10 } });
```

**Why?** Without `fps`, spring animations don't know the time scale and will produce incorrect values.

### 2. Sequence Timing - NO Overlaps

```typescript
// ✅ CORRECT - Sequential, non-overlapping
const SECTION_1 = { start: 0, duration: 150 };      // 0-150
const SECTION_2 = { start: 150, duration: 150 };    // 150-300
const SECTION_3 = { start: 300, duration: 150 };    // 300-450

<Sequence from={SECTION_1.start} durationInFrames={SECTION_1.duration}>
  <Scene1 />
</Sequence>
<Sequence from={SECTION_2.start} durationInFrames={SECTION_2.duration}>
  <Scene2 />
</Sequence>
<Sequence from={SECTION_3.start} durationInFrames={SECTION_3.duration}>
  <Scene3 />
</Sequence>

// ❌ WRONG - Overlapping sequences cause visual glitches!
<Sequence from={0} durationInFrames={180}>      // Ends at 180
<Sequence from={120} durationInFrames={180}>    // Starts at 120 - OVERLAP!
```

**Key Rule:** `NEXT.start = PREVIOUS.start + PREVIOUS.duration`

### 3. Remote Assets vs Static Files

```typescript
// ✅ CORRECT - Direct URL for remote assets
<Img src={imageUrl} />
<Video src={videoUrl} />

// ❌ WRONG - staticFile is only for local public/ files
<Img src={staticFile(remoteUrl)} />

// ✅ CORRECT - Local files with staticFile
<Img src={staticFile('logo.png')} />  // references public/logo.png
```

### 4. Schema Separation

Always separate your Zod schema into a `.schema.ts` file:

```typescript
// ✅ MyTemplate.schema.ts - Separate file
import { z } from "zod";

export const myTemplateSchema = z.object({
  title: z.string(),
  duration: z.number().default(150),
});

export type MyTemplateProps = z.infer<typeof myTemplateSchema>;

// ✅ MyTemplate.tsx - Imports type only
import type { MyTemplateProps } from "./MyTemplate.schema";

export const MyTemplate: React.FC<MyTemplateProps> = ({ title, duration }) => {
  // ...
};
```

**Why?** This enables backend integration without React dependencies. The backend can import the schema to validate props.

### 5. Font Loading for Lambda

Use `delayRender()` to block rendering until fonts load:

```typescript
// ✅ CORRECT - Blocks render until font loads
const waitForFont = delayRender("Loading Font");

fontFace.load()
  .then(() => {
    document.fonts.add(fontFace);
    continueRender(waitForFont);  // Resume render
  })
  .catch(() => {
    continueRender(waitForFont);  // Always continue, even on error!
  });
```

**Why?** Without `delayRender`, rendering may start before fonts load, resulting in fallback fonts in your videos.

---

## Animation Helpers

### Smooth Interpolation

```typescript
const opacity = interpolate(
  frame,
  [0, 30],        // Input range (frames 0-30)
  [0, 1],         // Output range (0% to 100% opacity)
  { extrapolateRight: "clamp" }  // Prevent values > 1
);
```

### Fade Out at End

```typescript
const { durationInFrames } = useVideoConfig();
const fadeOut = interpolate(
  frame,
  [durationInFrames - 30, durationInFrames],  // Last 30 frames
  [1, 0],
  { extrapolateLeft: "clamp" }  // Prevent fading before the fade-out starts
);
```

### Staggered Animations

```typescript
const items = ["Item 1", "Item 2", "Item 3"];
const STAGGER_DELAY = 10; // 10 frames between each item

{items.map((item, index) => {
  const itemOpacity = interpolate(
    frame,
    [index * STAGGER_DELAY, index * STAGGER_DELAY + 20],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return <div style={{ opacity: itemOpacity }}>{item}</div>;
})}
```

---

## Best Practices

### 1. Use AbsoluteFill as Root

```typescript
// ✅ CORRECT - AbsoluteFill handles positioning
<AbsoluteFill style={{ backgroundColor: "#000" }}>
  <Content />
</AbsoluteFill>

// ❌ Avoid - Manual positioning is error-prone
<div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}>
```

### 2. Extract Animation Constants

```typescript
// ✅ Define timing constants at the top
const FADE_IN_DURATION = 30;
const TITLE_START = 0;
const SUBTITLE_START = 45;
const CONTENT_START = 90;

// Use them consistently
const titleOpacity = interpolate(frame, [TITLE_START, TITLE_START + FADE_IN_DURATION], [0, 1]);
const subtitleOpacity = interpolate(frame, [SUBTITLE_START, SUBTITLE_START + FADE_IN_DURATION], [0, 1]);
```

### 3. Handle Frame 0

Lambda uses frame 0 to discover composition metadata. Ensure your component renders something valid at frame 0:

```typescript
export const MyTemplate: React.FC<Props> = (props) => {
  const frame = useCurrentFrame();

  // Frame 0 should return a valid, static render
  if (frame === 0) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <div>Loading...</div>
      </AbsoluteFill>
    );
  }

  // Rest of your animation logic
  // ...
};
```

### 4. Use Tailwind for Layout

Tailwind classes work great in Remotion:

```typescript
<AbsoluteFill className="bg-black flex items-center justify-center">
  <h1 className="text-6xl font-bold text-white">Hello</h1>
</AbsoluteFill>
```

---

## Standard Timing

| Duration | Frames (30fps) | Use Case |
|----------|----------------|----------|
| 1 second | 30 | Quick transitions |
| 5 seconds | 150 | Short clips |
| 15 seconds | 450 | TikTok/Reels |
| 30 seconds | 900 | Standard short-form |
| 60 seconds | 1800 | Extended content |

---

## Common Mistakes to Avoid

1. **Missing fps in spring()** - Always destructure fps from useVideoConfig()
2. **Overlapping Sequences** - Calculate start times carefully
3. **Forgetting delayRender** - Fonts and remote assets need it
4. **Using staticFile for URLs** - Only use for local public/ files
5. **Not clamping interpolations** - Use extrapolateRight/Left: "clamp"
6. **Ignoring frame 0** - Lambda needs valid render at frame 0
