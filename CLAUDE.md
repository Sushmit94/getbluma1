# Remotion Video Template - Claude Code Guide

This is a Remotion video project for creating programmatic video compositions. Claude Code can help you build, debug, and render videos.

## Quick Commands

```bash
pnpm dev          # Start Remotion Studio (preview at http://localhost:3000)
pnpm build        # Bundle for production
pnpm render       # Render video to file
```

## Project Structure

```
src/
├── Root.tsx                    # Composition registry (register all videos here)
├── index.ts                    # Entry point
├── index.css                   # Tailwind CSS imports
├── load-fonts.ts               # Font loading with delayRender
└── compositions/
    └── MyFirstComposition/
        ├── MyFirstComposition.tsx       # The video component
        ├── MyFirstComposition.schema.ts # Zod schema for props
        └── index.ts                     # Exports
```

## Critical Remotion Patterns

### 1. Sequence Timing (MANDATORY - Non-overlapping)
```typescript
// ✅ CORRECT - Sequences must NOT overlap
const SECTION_1 = { start: 0, duration: 150 };      // frames 0-150
const SECTION_2 = { start: 150, duration: 150 };    // frames 150-300
const SECTION_3 = { start: 300, duration: 150 };    // frames 300-450

// Rule: NEXT.start = PREVIOUS.start + PREVIOUS.duration

// ❌ WRONG - Overlapping sequences cause visual glitches
<Sequence from={0} durationInFrames={180}>
<Sequence from={120} durationInFrames={180}>  // OVERLAP at 120-180!
```

### 2. Spring Animations (Always pass fps)
```typescript
// ✅ CORRECT
const { fps } = useVideoConfig();
const scale = spring({ frame, from: 0, to: 1, fps, config: { damping: 10 } });

// ❌ WRONG - Missing fps causes incorrect timing
const scale = spring({ frame, from: 0, to: 1, config: { damping: 10 } });
```

### 3. Font Loading (Required for Lambda rendering)
```typescript
import { continueRender, delayRender, staticFile } from 'remotion';

// In component:
const [handle] = useState(() => delayRender('Loading fonts'));

useEffect(() => {
  const font = new FontFace('Poppins', `url(${staticFile('fonts/Poppins-Regular.ttf')})`);
  font.load().then(() => {
    document.fonts.add(font);
    continueRender(handle);
  });
}, [handle]);
```

### 4. Remote Assets
```typescript
// ✅ CORRECT - Direct URLs for remote assets
<Img src="https://example.com/image.png" />
<Video src="https://s3.amazonaws.com/bucket/video.mp4" />

// ✅ CORRECT - staticFile() for local files in public/
<Img src={staticFile('logo.png')} />  // references public/logo.png

// ❌ WRONG - staticFile is NOT for remote URLs
<Img src={staticFile(remoteUrl)} />
```

### 5. Zod Schema (Separate file for backend compatibility)
```typescript
// MyComposition.schema.ts
import { z } from 'zod';

export const myCompositionSchema = z.object({
  title: z.string(),
  backgroundColor: z.string().default('#000000'),
  items: z.array(z.object({
    text: z.string(),
    imageUrl: z.string().url(),
  })),
});

// MyComposition.tsx
import { myCompositionSchema } from './MyComposition.schema';

export const MyComposition: React.FC<z.infer<typeof myCompositionSchema>> = (props) => {
  // Component implementation
};
```

## Common Tasks

### Add a new composition
1. Create folder: `src/compositions/MyNewComp/`
2. Create schema: `MyNewComp.schema.ts`
3. Create component: `MyNewComp.tsx`
4. Register in `src/Root.tsx`:
```typescript
<Composition
  id="MyNewComp"
  component={MyNewComp}
  durationInFrames={300}
  fps={30}
  width={1080}
  height={1920}
  schema={myNewCompSchema}
  defaultProps={{ /* ... */ }}
/>
```

### Render a specific composition
```bash
npx remotion render MyFirstComposition out/video.mp4
```

### Preview with different props
Edit props in Remotion Studio sidebar, or pass via CLI:
```bash
npx remotion render MyFirstComposition --props='{"title":"Hello"}'
```

## Tailwind CSS

This project uses Tailwind CSS v4. Styles are imported in `src/index.css`:
```css
@import "tailwindcss";
```

Use Tailwind classes directly in components:
```tsx
<div className="flex items-center justify-center bg-gradient-to-r from-purple-500 to-pink-500">
  <h1 className="text-6xl font-bold text-white">Hello</h1>
</div>
```

## Video Specs

- **Resolution**: 1080x1920 (9:16 vertical for social media)
- **Frame Rate**: 30 fps
- **Duration**: Calculated as `durationInFrames / fps` seconds

## Debugging

- **Black screen**: Check Sequence timing for overlaps
- **Animation jank**: Ensure spring() has fps parameter
- **Fonts not loading**: Check delayRender/continueRender pattern
- **Remote images not showing**: Verify URL is accessible, no CORS issues
