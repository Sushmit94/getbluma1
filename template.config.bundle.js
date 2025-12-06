(function() { return { templateConfig: {
  "id": "imessage-dialogue",
  "name": "iMessage Dialogue",
  "description": "iOS-style text message conversation with voice narration for viral social media content",
  "category": "entertainment",
  "version": "1.0.0",
  "requiredServices": {
    "scriptGeneration": true,
    "textGeneration": false,
    "voiceGeneration": true,
    "imagePromptGeneration": false,
    "imageGeneration": false,
    "bulkImageGeneration": false,
    "gifGeneration": false,
    "assetCollectionRetrieval": false,
    "frameExtraction": false,
    "captionGeneration": true,
    "backgroundProcessing": true,
    "ugcVideoGeneration": false,
    "remotionRender": true
  },
  "serviceDependencies": {
    "voiceGeneration": [
      "scriptGeneration"
    ],
    "captionGeneration": [
      "scriptGeneration"
    ],
    "backgroundProcessing": [
      "voiceGeneration"
    ],
    "remotionRender": [
      "voiceGeneration",
      "backgroundProcessing"
    ]
  },
  "remotion": {
    "componentName": "IMessageDialogueVideo",
    "compositionId": "IMessageDialogueVideo",
    "supportsFrameRange": true,
    "supportsDimensions": false,
    "defaultFps": 30,
    "defaultDuration": 600,
    "outputFormat": "mp4"
  },
  "assetHandling": {
    "requiresBackgroundVideo": false,
    "allowedAssetTypes": [
      "video",
      "audio",
      "image",
      "gif"
    ],
    "primaryBackgroundAsset": "backgroundClip",
    "skipAssetValidation": false
  },
  "durationStrategy": {
    "mode": "fixed",
    "defaultDuration": 30,
    "minimumDuration": 10,
    "maximumDuration": 180,
    "padding": {
      "before": 0,
      "after": 0
    }
  },
  "settings": {
    "defaultDuration": 30,
    "supportedPlatforms": [
      "tiktok",
      "instagram",
      "youtube"
    ],
    "aspectRatio": "9:16",
    "resolution": "1080x1920",
    "fps": 30
  },
  "transformToRemotionProps": "(results,inputs)=>{const watermark=inputs?.watermark??false;console.log(\"\\u{1F50D} IMESSAGE TRANSFORM: Starting transform\");console.log(\"\\u{1F50D} IMESSAGE TRANSFORM: results.scriptGeneration:\",JSON.stringify(results.scriptGeneration,null,2));if(!results.scriptGeneration){throw new Error(\"IMessageDialogue requires scriptGeneration results\")}const scriptData=results.scriptGeneration?.scripts?.[0]||(Array.isArray(results.scriptGeneration)?results.scriptGeneration[0]:results.scriptGeneration);console.log(\"\\u{1F50D} IMESSAGE TRANSFORM: scriptData extracted:\",JSON.stringify(scriptData,null,2));const dialogue=scriptData?.dialogue||scriptData?.script||scriptData;console.log(\"\\u{1F50D} IMESSAGE TRANSFORM: dialogue extracted:\",JSON.stringify(dialogue,null,2));if(!Array.isArray(dialogue)){throw new Error(`IMessageDialogue expects dialogue array but got: ${typeof dialogue}`)}const script=dialogue.map(item=>({character:item.character===\"PersonA\"?\"PersonA\":\"PersonB\",line:sanitizeText(item.line||item.text)}));const audioFiles=results.voiceGeneration;if(!audioFiles||!Array.isArray(audioFiles)){throw new Error(\"IMessageDialogue requires voice generation results\")}for(const file of audioFiles){if(!file.audioTimings){throw new Error(`Missing audioTimings for script ${file.scriptId}`)}if(!Array.isArray(file.audioTimings)){throw new Error(`audioTimings should be an array for script ${file.scriptId}`)}for(let i=0;i<file.audioTimings.length;i++){const timing=file.audioTimings[i];if(!timing.words||!Array.isArray(timing.words)){throw new Error(`Invalid audioTimings[${i}].words for script ${file.scriptId}`)}}}const voiceScripts=audioFiles.flatMap(file=>file.voiceScripts||[]);if(!voiceScripts||voiceScripts.length===0){throw new Error(\"Voice generation must return voiceScripts with timing data\")}for(const vs of voiceScripts){if(typeof vs.startTime!==\"number\"){throw new Error(`Missing startTime for voiceScript ${vs.id}`)}if(!vs.audioUrl){throw new Error(`Missing audioUrl for voiceScript ${vs.id}`)}}const audioTimings=audioFiles[0].audioTimings.map(timing=>({...timing,words:sanitizeWhisperWords(timing.words)}));const totalAudioDuration=audioFiles.reduce((sum,file)=>sum+(file.duration||0),0);const durationInFrames=Math.ceil(totalAudioDuration*30);const backgroundClip=results.backgroundProcessing?.videoUrl||results.backgroundProcessing?.s3Url||results.backgroundProcessing?.outputUrl;if(!backgroundClip){throw new Error(\"backgroundProcessing service must provide video URL\")}console.log(\"\\u{1F3AC} IMESSAGE TRANSFORM: Final props with timing data\");console.log(\"  - Total audio duration:\",totalAudioDuration.toFixed(2),\"seconds\");console.log(\"  - Total words:\",audioTimings.reduce((sum,t)=>sum+t.words.length,0));console.log(\"  - Duration in frames:\",durationInFrames);const remotionProps={script,backgroundClip,voiceScripts,audioTimings,durationInFrames,watermark};console.log(\"\\u{1F50D} IMESSAGE TRANSFORM: Final Remotion props:\",JSON.stringify(remotionProps,null,2));console.log(\"\\u{1F50D} IMESSAGE TRANSFORM: script array length:\",script.length);console.log(\"\\u{1F50D} IMESSAGE TRANSFORM: First script item:\",script[0]);return remotionProps}",
  "scriptConfig": {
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
  "voiceConfig": {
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
  "backgroundProcessingConfig": {
    "videoCategory": "minecraft",
    "durationMode": "match-audio",
    "randomStart": true,
    "outputFormat": "mp4"
  },
  "captionConfig": {
    "prompt": "Create an engaging TikTok/Instagram caption for an iMessage-style conversation video. The caption should be relatable, casual, and encourage engagement (likes, comments, shares). Include a question or call-to-action at the end.",
    "includeHashtags": true,
    "hashtagCount": 5
  },
  "tags": [
    "workspace",
    "custom"
  ],
  "author": "workspace-user"
} }; })()