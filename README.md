# Bluma Remotion Starter Template

Welcome to your Daytona workspace for creating Bluma video compositions!

## Quick Start

1. **Start the development server:**

   ```bash
   pnpm dev
   ```

   Open http://localhost:3000 to see your compositions in Remotion Studio.

2. **Edit your composition:**

   Open `src/compositions/MyFirstComposition/MyFirstComposition.tsx`

3. **Preview in real-time:**

   Changes are hot-reloaded in Remotion Studio.

4. **Render your video:**

   ```bash
   pnpm render MyFirstComposition
   ```

   Output: `out/MyFirstComposition.mp4`

## Project Structure

```
├── src/
│   ├── index.ts              # Entry point (registerRoot)
│   ├── Root.tsx              # Composition registry
│   ├── index.css             # Tailwind import
│   ├── load-fonts.ts         # Font loading (Lambda-compatible)
│   ├── load-fonts.css        # @font-face declarations
│   └── compositions/
│       └── MyFirstComposition/
│           ├── MyFirstComposition.tsx        # Component
│           ├── MyFirstComposition.schema.ts  # Zod schema
│           └── index.ts                      # Barrel export
├── public/
│   └── fonts/                # Font files (TTF/OTF)
├── package.json
├── tsconfig.json
├── remotion.config.ts
└── PATTERNS.md               # Bluma patterns reference
```

## Creating New Compositions

### Step 1: Create the folder structure

```bash
mkdir -p src/compositions/MyNewTemplate
```

### Step 2: Create the schema file

```typescript
// src/compositions/MyNewTemplate/MyNewTemplate.schema.ts
import { z } from "zod";

export const myNewTemplateSchema = z.object({
  title: z.string(),
  // Add more props...
});

export type MyNewTemplateProps = z.infer<typeof myNewTemplateSchema>;
```

### Step 3: Create the component

```typescript
// src/compositions/MyNewTemplate/MyNewTemplate.tsx
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring } from "remotion";
import type { MyNewTemplateProps } from "./MyNewTemplate.schema";

export const MyNewTemplate: React.FC<MyNewTemplateProps> = ({ title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ALWAYS pass fps to spring!
  const scale = spring({ frame, fps, from: 0, to: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <h1 style={{ transform: `scale(${scale})` }}>{title}</h1>
    </AbsoluteFill>
  );
};
```

### Step 4: Create the barrel export

```typescript
// src/compositions/MyNewTemplate/index.ts
export { MyNewTemplate } from "./MyNewTemplate";
export { myNewTemplateSchema, type MyNewTemplateProps } from "./MyNewTemplate.schema";
```

### Step 5: Register in Root.tsx

```typescript
// src/Root.tsx
import { MyNewTemplate, myNewTemplateSchema } from "./compositions/MyNewTemplate";

<Composition
  id="MyNewTemplate"
  component={MyNewTemplate}
  durationInFrames={150}
  fps={30}
  width={1080}
  height={1920}
  schema={myNewTemplateSchema}
  defaultProps={{ title: "Hello!" }}
/>
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Remotion Studio (port 3000) |
| `pnpm build` | Bundle for production |
| `pnpm render` | Render a composition to video |
| `pnpm render:all` | Render all compositions |
| `pnpm lint` | Run ESLint and TypeScript checks |
| `pnpm upgrade` | Upgrade Remotion packages |

## Standard Dimensions

| Format | Width | Height | Aspect Ratio |
|--------|-------|--------|--------------|
| Portrait (TikTok/Reels) | 1080 | 1920 | 9:16 |
| Landscape (YouTube) | 1920 | 1080 | 16:9 |
| Square (Instagram) | 1080 | 1080 | 1:1 |

## Resources

- [Remotion Docs](https://www.remotion.dev/docs)
- [Zod Docs](https://zod.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [PATTERNS.md](./PATTERNS.md) - Bluma-specific patterns and best practices
