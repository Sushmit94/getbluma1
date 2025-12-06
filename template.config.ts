/**
 * ╔══════════════════════════════════════════════════════════════════════════════╗
 * ║                    WORKSPACE TEMPLATE CONFIGURATION                          ║
 * ║                                                                              ║
 * ║  This file defines how your Remotion template interacts with the backend     ║
 * ║  services orchestrator. The orchestrator reads this config and executes      ║
 * ║  Lambda microservices in a Directed Acyclic Graph (DAG) based on your        ║
 * ║  service requirements and dependencies.                                      ║
 * ║                                                                              ║
 * ║  HOW TO USE THIS FILE:                                                       ║
 * ║  1. Enable services by setting them to `true` in `requiredServices`          ║
 * ║  2. Uncomment and configure the corresponding service config section         ║
 * ║  3. Define dependencies in `serviceDependencies` for execution order         ║
 * ║  4. Implement `transformToRemotionProps` to map results to your component    ║
 * ║                                                                              ║
 * ║  REFERENCE: packages/pipeline-backend/src/types/standardTemplateConfig.ts    ║
 * ╚══════════════════════════════════════════════════════════════════════════════╝
 *
 * @fileoverview Template configuration for Daytona workspace video generation
 * @author Bluma Platform
 * @version 1.0.0
 *
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ SERVICE ORCHESTRATION OVERVIEW                                              │
 * ├─────────────────────────────────────────────────────────────────────────────┤
 * │                                                                             │
 * │  The orchestrator executes services in this general flow:                   │
 * │                                                                             │
 * │  ┌──────────────────┐                                                       │
 * │  │ Script/Text Gen  │─────┬──────────────────────────┐                      │
 * │  └──────────────────┘     │                          │                      │
 * │                           ▼                          ▼                      │
 * │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐           │
 * │  │ Voice Generation │  │  GIF Generation  │  │ Image Generation │           │
 * │  └──────────────────┘  └──────────────────┘  └──────────────────┘           │
 * │           │                    │                     │                      │
 * │           ▼                    │                     ▼                      │
 * │  ┌──────────────────┐          │            ┌──────────────────┐            │
 * │  │Background Process│          │            │ Image-to-Video   │            │
 * │  └──────────────────┘          │            └──────────────────┘            │
 * │           │                    │                     │                      │
 * │           └────────────────────┴─────────────────────┘                      │
 * │                                │                                            │
 * │                                ▼                                            │
 * │                       ┌──────────────────┐                                  │
 * │                       │  Remotion Render │                                  │
 * │                       └──────────────────┘                                  │
 * │                                                                             │
 * │  Services without dependencies run in PARALLEL. Add dependencies to        │
 * │  enforce sequential execution when needed.                                  │
 * │                                                                             │
 * └─────────────────────────────────────────────────────────────────────────────┘
 */

// ═══════════════════════════════════════════════════════════════════════════════
// TYPE DEFINITIONS (Inline for workspace portability)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Service requirements - enable/disable each microservice
 * Set to `true` to enable, `false` to disable
 */
interface ServiceRequirements {
  /** AI script/dialogue generation using Gemini or Claude */
  scriptGeneration?: boolean;
  /** Custom AI text generation with user-defined JSON schema */
  textGeneration?: boolean;
  /** Text-to-speech audio generation via ElevenLabs */
  voiceGeneration?: boolean;
  /** Generate image prompts from context (for downstream image generation) */
  imagePromptGeneration?: boolean;
  /** Generate structured JSON parameters for Nano Pro image models */
  structuredImagePromptGeneration?: boolean;
  /** AI image generation (DALL-E 3, Seedream-4, Nano Banana) */
  imageGeneration?: boolean;
  /** Generate multiple images from an array of prompts */
  bulkImageGeneration?: boolean;
  /** Search and download GIFs from Giphy */
  gifGeneration?: boolean;
  /** Search Pinterest for images */
  pinterestSearch?: boolean;
  /** Retrieve assets from pre-approved collections */
  assetCollectionRetrieval?: boolean;
  /** Retrieve stock images from Pexels */
  pexelsImageRetrieval?: boolean;
  /** Extract frames from video files */
  frameExtraction?: boolean;
  /** Generate social media captions with hashtags */
  captionGeneration?: boolean;
  /** Select and process background video (Minecraft, Roblox, etc.) */
  backgroundProcessing?: boolean;
  /** HeyGen Avatar IV video with voice */
  ugcVideoGeneration?: boolean;
  /** HeyGen Avatar IV video without speech (silence mode) */
  ugcVideoGenerationNoSpeech?: boolean;
  /** Convert image to video (Veo 3, Sora 2, Hailuo, Kling) */
  imageToVideoGeneration?: boolean;
  /** Full HeyGen avatar video generation */
  heygenAvatarGeneration?: boolean;
  /** AI video from text prompt (Sora, Runway, Kling) */
  aiVideoGeneration?: boolean;
  /** Final Remotion video render - ALWAYS enabled */
  remotionRender?: boolean;
}

/**
 * Service dependencies - defines DAG execution order
 * Key: service name, Value: array of services that must complete first
 */
type ServiceDependencies = {
  [K in keyof ServiceRequirements]?: (keyof ServiceRequirements)[];
};

/**
 * Results from service execution - passed to transformToRemotionProps
 */
interface ServiceResults {
  /** Script generation results */
  scriptGeneration?: {
    scripts?: Array<{
      speaker?: string;
      character?: string;
      text: string;
      emotion?: string;
      action?: string;
      gifKeyword?: string;
    }>;
    rawOutput?: any;
  };
  /** Voice generation results - array of audio files with metadata */
  voiceGeneration?: Array<{
    audioUrl: string;
    duration: number;
    speaker?: string;
    text?: string;
  }>;
  /** GIF generation results */
  gifGeneration?: Array<{
    url: string;
    keyword: string;
    width?: number;
    height?: number;
  }>;
  /** Background video processing results */
  backgroundProcessing?: {
    videoUrl: string;
    duration: number;
    format: string;
  };
  /** Image generation results */
  imageGeneration?: Array<{
    imageUrl: string;
    prompt?: string;
    nodeId?: string;
  }>;
  /** Image-to-video generation results */
  imageToVideoGeneration?: {
    videoUrl: string;
    duration: number;
  };
  /** Caption generation results */
  captionGeneration?: {
    caption: string;
    hashtags: string[];
  };
  /** Text generation results (custom schema) */
  textGeneration?: any;
  /** Asset collection results */
  assetCollectionRetrieval?: Array<{
    assetUrl: string;
    assetType: string;
    collectionId: string;
  }>;
  /** Total audio duration in seconds */
  totalAudioDuration?: number;
}

/**
 * Full template configuration interface
 */
interface StandardTemplateConfig {
  // Core metadata
  id: string;
  name: string;
  description: string;
  category: 'entertainment' | 'promotional' | 'educational' | 'informational';
  version?: string;
  tags?: string[];
  author?: string;

  // Service orchestration
  requiredServices: ServiceRequirements;
  serviceDependencies?: ServiceDependencies;

  // Remotion rendering config
  remotion: {
    componentName: string;
    compositionId: string;
    supportsFrameRange: boolean;
    supportsDimensions: boolean;
    defaultFps?: number;
    defaultDuration?: number;
    outputFormat?: 'mp4' | 'webm' | 'gif';
  };

  // Asset handling
  assetHandling: {
    requiresBackgroundVideo: boolean;
    allowedAssetTypes: ('video' | 'audio' | 'image' | 'gif')[];
    primaryBackgroundAsset?: string;
    skipAssetValidation?: boolean;
  };

  // Duration strategy
  durationStrategy: {
    mode: 'fixed' | 'match-audio' | 'slide-based' | 'dynamic';
    defaultDuration: number;
    minimumDuration?: number;
    maximumDuration?: number;
    padding?: { before?: number; after?: number };
  };

  // General settings
  settings: {
    defaultDuration: number;
    supportedPlatforms: string[];
    aspectRatio?: string;
    resolution?: string;
    fps?: number;
  };

  // Service-specific configs (add when enabling services)
  scriptConfig?: ScriptConfig;
  voiceConfig?: VoiceConfig;
  gifConfig?: GifConfig;
  backgroundProcessingConfig?: BackgroundProcessingConfig;
  imageConfigs?: ImageConfig[];
  imageToVideoConfig?: ImageToVideoConfig;
  assetCollectionConfig?: AssetCollectionConfig;
  captionConfig?: CaptionConfig;
  heygenAvatarConfig?: HeygenAvatarConfig;
  aiVideoGenerationConfig?: AIVideoGenerationConfig;
  textGenerationConfig?: TextGenerationConfig;

  // Transform function - converts service results to Remotion props
  transformToRemotionProps: (results: ServiceResults, inputs?: any) => any;
}

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE CONFIG TYPE DEFINITIONS
// ─────────────────────────────────────────────────────────────────────────────

interface ScriptConfig {
  systemPrompt: string;
  generationPrompt: string;
  model?: 'gemini' | 'gemini-2.5-flash' | 'gemini-2.5-pro' | 'claude' | 'claude-sonnet';
  maxTokens?: number;
  temperature?: number;
  exampleOutputs?: any[];
  constraints?: string[];
}

interface VoiceConfig {
  characters?: Array<{ name: string; personality?: string; description?: string }>;
  voiceSettings?: { [name: string]: { voiceId: string; voiceName?: string; settings?: any } };
  defaultVoice?: string;
  removeAsterisks?: boolean;
  audioFormat?: 'mp3' | 'wav' | 'ogg';
  sampleRate?: 22050 | 44100;
}

interface GifConfig {
  count: number;
  selectionMode?: 'random' | 'custom';
  customLineIndices?: number[];
  rating?: 'g' | 'pg' | 'pg-13' | 'r';
}

interface BackgroundProcessingConfig {
  videoCategory: 'minecraft' | 'roblox' | 'satisfying' | 'parkour' | 'mixed' | 'asmr' | 'gaming';
  durationMode: 'fixed' | 'match-audio';
  randomStart?: boolean;
  outputFormat?: 'mp4' | 'webm';
  fixedDuration?: number;
}

interface ImageConfig {
  nodeId: string;
  model: 'dalle-3' | 'seedream-4' | 'nano-banana' | 'nano-banana-pro' | 'midjourney';
  promptField?: string;
  staticPrompt?: string;
  targetField?: string;
  size?: '256x256' | '512x512' | '1024x1024' | '1024x1792' | '1792x1024';
  quality?: 'standard' | 'hd';
  count?: number;
  style?: 'vivid' | 'natural';
}

interface ImageToVideoConfig {
  model: 'veo-3' | 'sora-2-pro' | 'hailuo-2.3' | 'kling-v1' | 'kling-v1.6' | 'runway-gen3';
  imageSource: 'imageGeneration' | 'assetCollection' | 'upload';
  duration?: number;
  resolution?: '720p' | '1080p' | '4k';
  aspectRatio?: '16:9' | '9:16' | '1:1' | '4:3';
  promptSource?: 'script' | 'custom' | 'imageGeneration';
  customPrompt?: string;
  motionIntensity?: 'low' | 'medium' | 'high';
  cameraMovement?: 'static' | 'subtle' | 'dynamic' | 'cinematic';
}

interface AssetCollectionConfig {
  collections: Array<{ collectionId: string; count?: number; assetType?: 'image' | 'video' | 'audio' }>;
  shuffle?: boolean;
}

interface CaptionConfig {
  prompt: string;
  includeHashtags?: boolean;
  hashtagCount?: number;
  platform?: 'tiktok' | 'instagram' | 'youtube' | 'twitter';
  maxLength?: number;
}

interface HeygenAvatarConfig {
  quality?: 'low' | 'medium' | 'high';
  avatarId?: string;
  videoParams?: { orientation?: 'portrait' | 'landscape' | 'square'; fit?: string; resolution?: string };
  background?: { type: 'color' | 'image' | 'video' | 'transparent'; value?: string };
  enhanceImage?: boolean;
}

interface AIVideoGenerationConfig {
  model: 'sora-2-pro' | 'runway-gen3' | 'kling-v1' | 'kling-v1.6' | 'pika-2.0';
  duration?: number;
  aspectRatio?: '16:9' | '9:16' | '1:1';
  resolution?: 'standard' | 'high' | '4k';
  promptSource?: 'script' | 'custom' | 'textGeneration';
  customPrompt?: string;
  style?: string;
}

interface TextGenerationConfig {
  systemPrompt: string;
  generationPrompt: string;
  model?: 'gemini' | 'claude';
  outputSchema?: string;
  maxTokens?: number;
  temperature?: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE CONFIGURATION - EDIT BELOW
// ═══════════════════════════════════════════════════════════════════════════════

export const templateConfig: StandardTemplateConfig = {
  // ═══════════════════════════════════════════════════════════════════════════
  // CORE METADATA (Required)
  // ═══════════════════════════════════════════════════════════════════════════

  id: 'imessage-dialogue',
  name: 'iMessage Dialogue',
  description: 'iOS-style text message conversation with voice narration for viral social media content',
  category: 'entertainment',
  version: '1.0.0',

  // ═══════════════════════════════════════════════════════════════════════════
  // SERVICE REQUIREMENTS
  // Enable services by setting to `true`. Must provide corresponding config.
  // ═══════════════════════════════════════════════════════════════════════════
  requiredServices: {
    scriptGeneration: true,
    textGeneration: false,
    voiceGeneration: true,
    imagePromptGeneration: false,
    imageGeneration: false,
    bulkImageGeneration: false,
    gifGeneration: false,
    assetCollectionRetrieval: false,
    frameExtraction: false,
    captionGeneration: true,
    backgroundProcessing: true,
    ugcVideoGeneration: false,
    remotionRender: true,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // SERVICE DEPENDENCIES (DAG)
  // Services run in PARALLEL by default. Add dependencies for sequential execution.
  // ═══════════════════════════════════════════════════════════════════════════
  serviceDependencies: {
    voiceGeneration: ["scriptGeneration"],
    captionGeneration: ["scriptGeneration"],
    backgroundProcessing: ["voiceGeneration"],
    remotionRender: ["voiceGeneration","backgroundProcessing"],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // REMOTION CONFIG (Required)
  // ═══════════════════════════════════════════════════════════════════════════
  remotion: {
    componentName: 'IMessageDialogueVideo',
    compositionId: 'IMessageDialogueVideo',  // Must match the composition ID in Root.tsx
    supportsFrameRange: true,
    supportsDimensions: false,
    defaultFps: 30,
    defaultDuration: 600,  // 30 seconds at 30fps
    outputFormat: 'mp4',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // ASSET HANDLING (Required)
  // ═══════════════════════════════════════════════════════════════════════════
  assetHandling: {
    requiresBackgroundVideo: false,
    allowedAssetTypes: ['video', 'audio', 'image', 'gif'],
    primaryBackgroundAsset: 'backgroundClip',
    skipAssetValidation: false,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // DURATION STRATEGY (Required)
  // ═══════════════════════════════════════════════════════════════════════════
  durationStrategy: {
    mode: 'fixed',  // 'fixed' | 'match-audio' | 'slide-based' | 'dynamic'
    defaultDuration: 30,
    minimumDuration: 10,
    maximumDuration: 180,
    padding: { before: 0, after: 0 },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // SETTINGS (Required)
  // ═══════════════════════════════════════════════════════════════════════════
  settings: {
    defaultDuration: 30,
    supportedPlatforms: ['tiktok', 'instagram', 'youtube'],
    aspectRatio: '9:16',
    resolution: '1080x1920',
    fps: 30,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // TRANSFORM FUNCTION (Required)
  // Converts service results to props for your Remotion component.
  // ═══════════════════════════════════════════════════════════════════════════
  transformToRemotionProps: (results: ServiceResults, inputs?: any) => {
    const watermark = inputs?.watermark ?? false;
    console.log('🔍 IMESSAGE TRANSFORM: Starting transform');
    console.log('🔍 IMESSAGE TRANSFORM: results.scriptGeneration:', JSON.stringify(results.scriptGeneration, null, 2));

    if (!results.scriptGeneration) {
      throw new Error('IMessageDialogue requires scriptGeneration results');
    }

    // Extract script data (same pattern as meme-dialogue)
    const scriptData = results.scriptGeneration?.scripts?.[0] ||
                      (Array.isArray(results.scriptGeneration) ? results.scriptGeneration[0] : results.scriptGeneration);

    console.log('🔍 IMESSAGE TRANSFORM: scriptData extracted:', JSON.stringify(scriptData, null, 2));

    // Extract dialogue array
    const dialogue = scriptData?.dialogue ||
                    scriptData?.script ||
                    scriptData;

    console.log('🔍 IMESSAGE TRANSFORM: dialogue extracted:', JSON.stringify(dialogue, null, 2));

    if (!Array.isArray(dialogue)) {
      throw new Error(`IMessageDialogue expects dialogue array but got: ${typeof dialogue}`);
    }

    // Transform dialogue to script format expected by Remotion
    // Sanitize text to remove asterisks and other problematic characters
    const script = dialogue.map(item => ({
      character: item.character === 'PersonA' ? 'PersonA' : 'PersonB',
      line: sanitizeText(item.line || item.text)
    }));

    // Extract audio data from voice generation - REQUIRED
    const audioFiles = results.voiceGeneration;
    if (!audioFiles || !Array.isArray(audioFiles)) {
      throw new Error('IMessageDialogue requires voice generation results');
    }

    // Validate all audio files have timing data
    for (const file of audioFiles) {
      if (!file.audioTimings) {
        throw new Error(`Missing audioTimings for script ${file.scriptId}`);
      }
      if (!Array.isArray(file.audioTimings)) {
        throw new Error(`audioTimings should be an array for script ${file.scriptId}`);
      }
      for (let i = 0; i < file.audioTimings.length; i++) {
        const timing = file.audioTimings[i];
        if (!timing.words || !Array.isArray(timing.words)) {
          throw new Error(`Invalid audioTimings[${i}].words for script ${file.scriptId}`);
        }
      }
    }

    // Build voiceScripts with proper structure
    const voiceScripts = audioFiles.flatMap(file => file.voiceScripts || []);

    if (!voiceScripts || voiceScripts.length === 0) {
      throw new Error('Voice generation must return voiceScripts with timing data');
    }

    // Validate each voiceScript
    for (const vs of voiceScripts) {
      if (typeof vs.startTime !== 'number') {
        throw new Error(`Missing startTime for voiceScript ${vs.id}`);
      }
      if (!vs.audioUrl) {
        throw new Error(`Missing audioUrl for voiceScript ${vs.id}`);
      }
    }

    // Extract audioTimings and sanitize word text (remove asterisks)
    const audioTimings = audioFiles[0].audioTimings.map((timing: any) => ({
      ...timing,
      words: sanitizeWhisperWords(timing.words)
    }));

    // Calculate total duration from audio
    const totalAudioDuration = audioFiles.reduce((sum, file) =>
      sum + (file.duration || 0), 0
    );

    // Use exact audio duration (no padding)
    const durationInFrames = Math.ceil(totalAudioDuration * 30); // 30fps

    // Get background from background processing - REQUIRED
    const backgroundClip = results.backgroundProcessing?.videoUrl ||
                          results.backgroundProcessing?.s3Url ||
                          results.backgroundProcessing?.outputUrl;

    if (!backgroundClip) {
      throw new Error('backgroundProcessing service must provide video URL');
    }

    console.log('🎬 IMESSAGE TRANSFORM: Final props with timing data');
    console.log('  - Total audio duration:', totalAudioDuration.toFixed(2), 'seconds');
    console.log('  - Total words:', audioTimings.reduce((sum: number, t: any) => sum + t.words.length, 0));
    console.log('  - Duration in frames:', durationInFrames);

    const remotionProps = {
      script,
      backgroundClip,
      voiceScripts,
      audioTimings,
      durationInFrames,
      watermark
    };

    console.log('🔍 IMESSAGE TRANSFORM: Final Remotion props:', JSON.stringify(remotionProps, null, 2));
    console.log('🔍 IMESSAGE TRANSFORM: script array length:', script.length);
    console.log('🔍 IMESSAGE TRANSFORM: First script item:', script[0]);

    return remotionProps;
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // SERVICE CONFIGS (Uncomment when enabling services)
  // ═══════════════════════════════════════════════════════════════════════════

  scriptConfig: {
      "systemPrompt": "You are an expert viral storyteller who creates engaging text message conversations for social media.\n\nWRITING STYLE:\n- Write dramatic, story-driven narratives (not informational Q&A)\n- Create tension, conflict, plot twists, and cliffhanger endings\n- Use natural, conversational text message language\n- Maintain perfect grammar, spelling, and capitalization (casual tone does NOT mean incorrect grammar)\n- Vary message lengths for dramatic effect (mix short punchy responses with longer explanations)\n- Build authentic character voices and dynamics\n- Make viewers want to comment for part 2",
      "generationPrompt": "Create a viral text message story about: {topic}\n\nSTRUCTURE REQUIREMENTS:\n- 15-30 total message exchanges (aim for ~20 messages)\n- Story arc: Setup → Conflict → Twist → Cliffhanger ending\n- End with call-to-action (e.g., \"Comment for part 2!\")\n- Two characters only: PersonA (Gray Texter) and PersonB (Blue Texter)\n- Natural back-and-forth conversation flow\n\nFORMATTING RULES (CRITICAL):\n- Use PROPER SPELLING for ALL words including slang (write \"OMG\" not \"O M G\", \"idk\" not \"i d k\")\n- Use PROPER CAPITALIZATION (only capitalize first word of sentences + proper nouns + intentional ALL CAPS for emphasis)\n- Use PROPER SPACING (write \"3am\" not \"3 a m\", no extra spaces in words or abbreviations)\n- Use punctuation appropriately (periods, commas, question marks, exclamation points)\n- DO NOT use asterisks (*) for emphasis - they break rendering and TTS narration\n- Casual/conversational tone ≠ bad grammar or spelling\n\nCHARACTER GUIDELINES:\n- PersonA (Gray Texter): Can be any personality that fits the story\n- PersonB (Blue Texter): Can be any personality that fits the story\n- Characters should have distinct voices and personalities\n- Allow for varied dynamics (not just question/answer format)\n\nOUTPUT FORMAT:\nReturn ONLY a JSON array of dialogue entries:\n[\n  {\"character\": \"PersonA\", \"line\": \"Hey Noah!\"},\n  {\"character\": \"PersonB\", \"line\": \"Who is this?\"},\n  {\"character\": \"PersonA\", \"line\": \"It's Ms Natasha your biology teacher\"},\n  ...\n]\n\nCRITICAL: Return ONLY the dialogue array - NO wrapping object, NO additional fields, NO explanations.\n\n**Story topic**: {topic}",
      "exampleOutputs": [
          [
              {
                  "character": "PersonA",
                  "line": "Hey Noah!"
              },
              {
                  "character": "PersonB",
                  "line": "Who is this?"
              },
              {
                  "character": "PersonA",
                  "line": "It's Ms Natasha your biology teacher"
              },
              {
                  "character": "PersonB",
                  "line": "Oh hey miss Natasha\nAny reason why you are messaging me?"
              },
              {
                  "character": "PersonA",
                  "line": "Yes it's about your test"
              },
              {
                  "character": "PersonB",
                  "line": "Oh no!\nDid I fail?"
              },
              {
                  "character": "PersonA",
                  "line": "No you actually passed"
              },
              {
                  "character": "PersonB",
                  "line": "So what's the problem?"
              },
              {
                  "character": "PersonA",
                  "line": "Why did you draw dinga-lings on your paper?!"
              },
              {
                  "character": "PersonB",
                  "line": "Right those…"
              },
              {
                  "character": "PersonA",
                  "line": "Is there any particular reason as to why you put them on the test?"
              },
              {
                  "character": "PersonB",
                  "line": "Well, IT is a BIOLOGY test"
              },
              {
                  "character": "PersonA",
                  "line": "Not funny Noah"
              },
              {
                  "character": "PersonB",
                  "line": "I just wanted to show you what you was missing out on 😉"
              },
              {
                  "character": "PersonA",
                  "line": "Oh wow you're actually so smooth!\nBut I'm still going to have to talk to the principal about this.\nAnd your parents."
              },
              {
                  "character": "PersonB",
                  "line": "No wait please…\nIt was just a harmless joke"
              },
              {
                  "character": "PersonA",
                  "line": "Noah, that was extremely inappropriate!"
              },
              {
                  "character": "PersonB",
                  "line": "Don't act like you didn't find it funny!"
              },
              {
                  "character": "PersonA",
                  "line": "It's not."
              },
              {
                  "character": "PersonB",
                  "line": "If you don't tell anyone I'll make it worth your while"
              },
              {
                  "character": "PersonA",
                  "line": "Dude what?!\nI'm literally your teacher and 20 years older than you\nAnd I'm a married woman Noah"
              },
              {
                  "character": "PersonB",
                  "line": "Being married to Mr Davis doesn't count"
              },
              {
                  "character": "PersonA",
                  "line": "And why not?"
              },
              {
                  "character": "PersonB",
                  "line": "Well…\nWe all know he's gay\nEveryone knows it"
              },
              {
                  "character": "PersonA",
                  "line": "NOAH!\nThat's it!\nI'm phoning your parents."
              },
              {
                  "character": "PersonB",
                  "line": "No wait!\nI'll do anything you want!"
              },
              {
                  "character": "PersonA",
                  "line": "Anything?"
              },
              {
                  "character": "PersonB",
                  "line": "Anything"
              },
              {
                  "character": "PersonA",
                  "line": "Meet me at the back of my classroom during lunch."
              },
              {
                  "character": "PersonB",
                  "line": "Comment for part 2!"
              }
          ]
      ],
      "constraints": [
          "15-30 message exchanges minimum (aim for ~20)",
          "Story-driven with clear narrative arc (setup → conflict → twist → cliffhanger)",
          "Perfect grammar, spelling, capitalization, and spacing",
          "Cliffhanger ending with call-to-action (e.g., 'Comment for part 2!')",
          "Natural, authentic text message conversation style",
          "Engaging enough to make viewers watch until the end and want more"
      ],
      "model": "gemini",
      "maxTokens": 2000,
      "temperature": 0.8
  },

  voiceConfig: {
      "characters": [
          {
              "name": "PersonA",
              "personality": "questioning/curious",
              "description": "The curious friend who asks questions and seeks information",
              "traits": [
                  "curious",
                  "questioning",
                  "relatable",
                  "casual"
              ]
          },
          {
              "name": "PersonB",
              "personality": "confident/informative",
              "description": "The knowledgeable friend who provides answers and explanations",
              "traits": [
                  "confident",
                  "informative",
                  "helpful",
                  "direct"
              ]
          }
      ],
      "voiceSettings": {
          "PersonA": {
              "voiceId": "ErXwobaYiN019PkySvjV",
              "voiceName": "Antoni",
              "settings": {
                  "stability": 0.5,
                  "similarityBoost": 0.75,
                  "style": 0.2,
                  "useSpeakerBoost": true
              }
          },
          "PersonB": {
              "voiceId": "TxGEqnHWrfWFTfGW9XjX",
              "voiceName": "Josh",
              "settings": {
                  "stability": 0.5,
                  "similarityBoost": 0.75,
                  "style": 0.2,
                  "useSpeakerBoost": true
              }
          }
      },
      "defaultVoice": "PersonA",
      "removeAsterisks": true,
      "audioFormat": "mp3",
      "sampleRate": 44100,
      "excludeFromVoice": []
  },

  /*
  gifConfig: {
    count: 3,
    selectionMode: 'random',
  },
  */

  backgroundProcessingConfig: {
      "videoCategory": "minecraft",
      "durationMode": "match-audio",
      "randomStart": true,
      "outputFormat": "mp4"
  },

  /*
  imageConfigs: [{
    nodeId: 'main-image',
    model: 'dalle-3',
    promptField: 'imagePrompt',
    size: '1024x1024',
    quality: 'hd',
  }],
  */

  /*
  imageToVideoConfig: {
    model: 'veo-3',
    imageSource: 'imageGeneration',
    duration: 5,
    resolution: '1080p',
    aspectRatio: '9:16',
  },
  */

  captionConfig: {
      "prompt": "Create an engaging TikTok/Instagram caption for an iMessage-style conversation video. The caption should be relatable, casual, and encourage engagement (likes, comments, shares). Include a question or call-to-action at the end.",
      "includeHashtags": true,
      "hashtagCount": 5
  },

  tags: ['workspace', 'custom'],
  author: 'workspace-user',
};

export default templateConfig;
