import { z } from "zod";

export const iMessageDialogueVideoSchema = z.object({
  script: z.array(
    z.object({
      character: z.enum(["PersonA", "PersonB"]),
      line: z.string(),
    })
  ),
  backgroundClip: z.string().default("backgrounds/minecraft_parkour.mp4"),
  voiceScripts: z.array(z.object({
    id: z.string(),
    character: z.string().optional(),
    text: z.string(),
    audioUrl: z.string().optional(),
    duration: z.number().optional(),
  })).optional(),
  audioTimings: z.array(z.object({
    scriptId: z.string(),
    words: z.array(z.object({
      word: z.string(),
      start: z.number(),
      end: z.number(),
    })),
    totalDuration: z.number(),
  })).optional(),
  durationInFrames: z.number().optional(),
});

export type IMessageDialogueVideoProps = z.infer<typeof iMessageDialogueVideoSchema>;
