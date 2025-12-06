import { z } from "zod";

/**
 * Schema for MyFirstComposition props
 *
 * Separating the schema into its own file enables:
 * 1. Backend integration without React dependencies
 * 2. Type inference for both frontend and backend
 * 3. Runtime validation of props
 */
export const myFirstCompositionSchema = z.object({
  /** Main title text displayed prominently */
  title: z.string().describe("Main title text"),

  /** Optional subtitle shown below the title */
  subtitle: z.string().optional().describe("Optional subtitle"),

  /** Background color in hex format */
  backgroundColor: z
    .string()
    .default("#1a1a1a")
    .describe("Background color (hex)"),

  /** Text color in hex format */
  textColor: z.string().default("#ffffff").describe("Text color (hex)"),
});

/** TypeScript type inferred from the Zod schema */
export type MyFirstCompositionProps = z.infer<typeof myFirstCompositionSchema>;
