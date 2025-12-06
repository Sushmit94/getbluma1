# Remotion Patterns

Critical patterns for building Bluma-compatible Remotion compositions.

## 1. Spring Animations - ALWAYS Pass FPS

```typescript
// ✅ CORRECT
const { fps } = useVideoConfig();
const scale = spring({ frame, fps, from: 0, to: 1, config: { damping: 10 } });

// ❌ WRONG - Will crash or behave unexpectedly!
const scale = spring({ frame, from: 0, to: 1, config: { damping: 10 } });
```

**Why?** Without `fps`, spring animations don't know the time scale.

## 2. Sequence Timing - NO Overlaps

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

// ❌ WRONG - Overlapping sequences cause visual glitches!
<Sequence from={0} durationInFrames={180}>      // Ends at 180
<Sequence from={120} durationInFrames={180}>    // Starts at 120 - OVERLAP!
```

**Key Rule:** `NEXT.start = PREVIOUS.start + PREVIOUS.duration`

## 3. Remote vs Local Assets

```typescript
// ✅ CORRECT - Direct URL for remote assets (from services)
<Img src={imageUrl} />
<Video src={videoUrl} />

// ❌ WRONG - staticFile is only for local public/ files
<Img src={staticFile(remoteUrl)} />

// ✅ CORRECT - Local files with staticFile
<Img src={staticFile('logo.png')} />  // references public/logo.png
```

## 4. Schema Separation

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

**Why?** Enables backend integration without React dependencies.

## 5. Font Loading for Lambda

Use `delayRender()` to block rendering until fonts load:

```typescript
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

## 6. AbsoluteFill as Root

```typescript
// ✅ CORRECT
<AbsoluteFill style={{ backgroundColor: "#000" }}>
  <Content />
</AbsoluteFill>

// ❌ Avoid - Manual positioning is error-prone
<div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}>
```

## Animation Helpers

### Smooth Interpolation
```typescript
const opacity = interpolate(
  frame,
  [0, 30],        // Input range (frames 0-30)
  [0, 1],         // Output range (0% to 100% opacity)
  { extrapolateRight: "clamp" }
);
```

### Fade Out at End
```typescript
const { durationInFrames } = useVideoConfig();
const fadeOut = interpolate(
  frame,
  [durationInFrames - 30, durationInFrames],
  [1, 0],
  { extrapolateLeft: "clamp" }
);
```

### Staggered Animations
```typescript
const items = ["Item 1", "Item 2", "Item 3"];
const STAGGER_DELAY = 10;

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

## Standard Timing

| Duration | Frames (30fps) | Use Case |
|----------|----------------|----------|
| 1 second | 30 | Quick transitions |
| 5 seconds | 150 | Short clips |
| 15 seconds | 450 | TikTok/Reels |
| 30 seconds | 900 | Standard short-form |
| 60 seconds | 1800 | Extended content |

## Common Mistakes

1. **Missing fps in spring()** - Always destructure fps from useVideoConfig()
2. **Overlapping Sequences** - Calculate start times carefully
3. **Forgetting delayRender** - Fonts and remote assets need it
4. **Using staticFile for URLs** - Only use for local public/ files
5. **Not clamping interpolations** - Use extrapolateRight/Left: "clamp"
