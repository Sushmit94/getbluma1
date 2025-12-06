import React, { useMemo } from "react";
import { z } from "zod";
import { iMessageDialogueVideoSchema, type IMessageDialogueVideoProps } from './IMessageDialogue.schema';
export { iMessageDialogueVideoSchema, type IMessageDialogueVideoProps };
import {
  AbsoluteFill,
  Audio,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  staticFile,
  OffthreadVideo,
} from "remotion";

// Helper function to detect relationship from script context
function detectRelationship(script: Array<{ character: string; line: string }>): {
  name: string;
  initial: string;
  emoji: string;
} {
  const allText = script.map(s => s.line.toLowerCase()).join(' ');
  
  // Check for family relationships
  if (allText.includes('mom') || allText.includes('mother') || allText.includes('mama')) {
    return { name: 'Mom', initial: 'M', emoji: '❤️' };
  }
  if (allText.includes('dad') || allText.includes('father') || allText.includes('papa')) {
    return { name: 'Dad', initial: 'D', emoji: '👨' };
  }
  if (allText.includes('brother') || allText.includes('bro')) {
    return { name: 'Brother', initial: 'B', emoji: '👦' };
  }
  if (allText.includes('sister') || allText.includes('sis')) {
    return { name: 'Sister', initial: 'S', emoji: '👧' };
  }
  if (allText.includes('grandma') || allText.includes('grandmother') || allText.includes('nana')) {
    return { name: 'Grandma', initial: 'G', emoji: '👵' };
  }
  if (allText.includes('grandpa') || allText.includes('grandfather')) {
    return { name: 'Grandpa', initial: 'G', emoji: '👴' };
  }
  if (allText.includes('boyfriend') || allText.includes('bf')) {
    return { name: 'Boyfriend', initial: 'B', emoji: '💙' };
  }
  if (allText.includes('girlfriend') || allText.includes('gf')) {
    return { name: 'Girlfriend', initial: 'G', emoji: '💕' };
  }
  if (allText.includes('husband')) {
    return { name: 'Husband', initial: 'H', emoji: '💍' };
  }
  if (allText.includes('wife')) {
    return { name: 'Wife', initial: 'W', emoji: '💍' };
  }
  if (allText.includes('friend') || allText.includes('bestie')) {
    return { name: 'Friend', initial: 'F', emoji: '👋' };
  }
  if (allText.includes('boss') || allText.includes('manager')) {
    return { name: 'Boss', initial: 'B', emoji: '💼' };
  }
  if (allText.includes('teacher') || allText.includes('professor')) {
    return { name: 'Teacher', initial: 'T', emoji: '📚' };
  }
  
  // Default
  return { name: 'Contact', initial: 'C', emoji: '👤' };
}

// Helper function to ensure proper punctuation
function ensurePunctuation(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return text;
  
  // Check if last character is already punctuation
  const lastChar = trimmed[trimmed.length - 1];
  const hasPunctuation = /[.!?,;:]/.test(lastChar);
  
  // If no punctuation and it looks like a complete sentence, add a period
  if (!hasPunctuation && trimmed.length > 3) {
    return trimmed + '.';
  }
  
  return trimmed;
}

export const IMessageDialogueVideo: React.FC<IMessageDialogueVideoProps> = ({
  script,
  backgroundClip,
  voiceScripts = [],
  audioTimings = [],
  durationInFrames: backendDurationInFrames,
}) => {
  const { fps } = useVideoConfig();

  // Validation
  const hasValidData = script && script.length > 0 && Array.isArray(script) &&
                       backgroundClip && audioTimings && audioTimings.length > 0 &&
                       voiceScripts && voiceScripts.length > 0;

  if (!hasValidData) {
    if (!script || script.length === 0) {
      throw new Error('IMessageDialogue: No script provided. Production system requires real data.');
    }
    if (!backgroundClip) {
      throw new Error('IMessageDialogue: No backgroundClip provided. Production system requires background video.');
    }
    if (!audioTimings || audioTimings.length === 0) {
      throw new Error('IMessageDialogue: No audioTimings provided. Whisper transcription data required.');
    }
    if (!voiceScripts || voiceScripts.length === 0) {
      throw new Error('IMessageDialogue: No voiceScripts provided. Voice generation data required.');
    }
  }

  // Detect relationship for contact display
  const contactInfo = useMemo(() => detectRelationship(script), [script]);

  // Calculate message timing data
  const messageTimingData = useMemo(() => {
    const messages: Array<{
      index: number;
      character: "PersonA" | "PersonB";
      line: string;
      audioPath: string;
      startTime: number;
      endTime: number;
      wordTimings: Array<{ word: string; start: number; end: number }>;
    }> = [];

    let currentTime = 0;

    script.forEach((scene, index) => {
      const voiceScript = voiceScripts[index];
      const timing = audioTimings[index];

      if (!voiceScript || !timing) {
        console.warn(`Missing data for scene ${index}`);
        return;
      }

      const duration = timing.totalDuration;
      const audioPath = voiceScript.audioUrl || "";

      // Ensure line has proper punctuation
      const lineWithPunctuation = ensurePunctuation(scene.line);

      // Convert word timings to absolute time
      const wordTimings = timing.words.map(word => ({
        word: word.word,
        start: currentTime + word.start,
        end: currentTime + word.end,
      }));

      messages.push({
        index,
        character: scene.character,
        line: lineWithPunctuation,
        audioPath,
        startTime: currentTime,
        endTime: currentTime + duration,
        wordTimings,
      });

      currentTime += duration;
    });

    return {
      messages,
      totalDuration: currentTime,
    };
  }, [script, voiceScripts, audioTimings]);

  const totalDurationFrames = backendDurationInFrames || Math.ceil(messageTimingData.totalDuration * fps);

  return (
    <AbsoluteFill>
      {/* Background Video
      <BackgroundVideo
        videoPath={backgroundClip}
        totalDuration={totalDurationFrames}
      />
 */}
      {/* iMessage Conversation UI */}
      <IMessageConversation
        messages={messageTimingData.messages}
        contactInfo={contactInfo}
      />

      {/* Audio for all messages */}
      {messageTimingData.messages.map((msg, index) => {
        const startFrame = Math.floor(msg.startTime * fps);
        const durationFrames = Math.ceil((msg.endTime - msg.startTime) * fps);

        return (
          <Sequence key={index} from={startFrame} durationInFrames={durationFrames}>
            {msg.audioPath && msg.audioPath !== '' && (
              <Audio
                src={msg.audioPath.startsWith('http') ? msg.audioPath : staticFile(msg.audioPath)}
                volume={1.0}
              />
            )}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// Background Video Component
interface BackgroundVideoProps {
  videoPath: string;
  totalDuration: number;
}

const BackgroundVideo: React.FC<BackgroundVideoProps> = ({
  videoPath,
  totalDuration,
}) => {
  const frame = useCurrentFrame();

  const zoom = interpolate(frame, [0, totalDuration], [1.0, 1.15], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        backgroundColor: "#000000",
      }}
    >
      <OffthreadVideo
        src={videoPath.startsWith('http') ? videoPath : staticFile(videoPath)}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${zoom})`,
        }}
        muted
      />
    </AbsoluteFill>
  );
};

// iMessage Conversation Container
interface IMessageConversationProps {
  messages: Array<{
    index: number;
    character: "PersonA" | "PersonB";
    line: string;
    audioPath: string;
    startTime: number;
    endTime: number;
    wordTimings: Array<{ word: string; start: number; end: number }>;
  }>;
  contactInfo: {
    name: string;
    initial: string;
    emoji: string;
  };
}

const IMessageConversation: React.FC<IMessageConversationProps> = ({ messages, contactInfo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTimeSeconds = frame / fps;

  // Determine which messages should be visible
  const visibleMessages = messages.filter(msg => currentTimeSeconds >= msg.startTime);

  const displayMessages = visibleMessages.length > 0
    ? visibleMessages
    : (messages.length > 0 ? messages.slice(0, 1) : []);

  // Batch logic: Clear screen every 6 messages
  const MESSAGES_PER_BATCH = 6;
  const currentBatch = Math.floor(displayMessages.length / MESSAGES_PER_BATCH);
  const nextBatchMessages = displayMessages.slice(currentBatch * MESSAGES_PER_BATCH);

  const messagesInCurrentBatch = nextBatchMessages.length > 0
    ? nextBatchMessages
    : displayMessages.slice((currentBatch - 1) * MESSAGES_PER_BATCH, currentBatch * MESSAGES_PER_BATCH);

  return (
    <AbsoluteFill style={{ zIndex: 10 }}>
      <div style={{ display: "flex", flex: "1", flexDirection: "column", justifyContent: "center", gap: "36px" }}>
        {/* Phone Container - Dark Mode with ROUNDED CORNERS */}
        <div
          style={{
            position: "relative",
            display: "flex",
            width: "900px",
            paddingLeft: "20px",
            paddingRight: "20px",
            paddingBottom: "10px",
            flexDirection: "column",
            backgroundColor: "#000000",
            fontFamily: "SF Pro Display, -apple-system, BlinkMacSystemFont, sans-serif",
            overflow: "hidden",
            boxShadow: "25px 25px 10px 0px rgba(0, 0, 0, 0.35)",
            margin: "0 auto",
            marginBottom: "400px",
            borderRadius: "60px", // ADDED: iPhone-style rounded corners
          }}
        >
          {/* Dark Mode Header */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, zIndex: 10, paddingTop: "45px", paddingBottom: "30px", backgroundColor: "#36373A" }}>
            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* Back Button */}
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", left: "30px", width: "75px", height: "75px", color: "#007AFF" }}>
                <path d="M7.5 11.7486C7.5 12.0987 7.62428 12.39 7.91163 12.6718L14.5496 19.1656C14.7703 19.3921 15.0397 19.5 15.36 19.5C16.0116 19.5 16.535 18.9852 16.535 18.3419C16.535 18.016 16.3962 17.7248 16.1649 17.4931L10.2632 11.7459L16.1649 6.00414C16.399 5.76971 16.535 5.47528 16.535 5.15812C16.535 4.51201 16.0116 4 15.36 4C15.0369 4 14.7703 4.10782 14.5496 4.32854L7.91163 10.8254C7.62702 11.1014 7.50274 11.3958 7.5 11.7486Z" fill="currentColor" />
              </svg>

              {/* Profile Picture - DYNAMIC */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "15px" }}>
                <div style={{ width: "120px", height: "120px", overflow: "hidden", borderRadius: "50%" }}>
                  <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", backgroundImage: "linear-gradient(to bottom, #A5ABB9, #858994)", textAlign: "center" }}>
                    <span style={{ fontSize: "54px", fontWeight: 600, color: "white" }}>{contactInfo.initial}</span>
                  </div>
                </div>

                {/* Contact Name - DYNAMIC */}
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontSize: "27px", fontWeight: 500, color: "white" }}>{contactInfo.name} {contactInfo.emoji}</span>
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "27px", height: "27px", flexShrink: 0, color: "#8E8E93" }}>
                    <path d="M16.535 11.7486C16.5295 11.3958 16.402 11.1014 16.1174 10.8254L9.48535 4.32854C9.25873 4.10782 8.99214 4 8.66634 4C8.02338 4 7.5 4.51201 7.5 5.15812C7.5 5.47528 7.63016 5.76971 7.8642 6.00414L13.7659 11.7459L7.8642 17.4931C7.6329 17.7248 7.5 18.016 7.5 18.3419C7.5 18.9852 8.02338 19.5 8.66634 19.5C8.98665 19.5 9.25873 19.3921 9.48535 19.1656L16.1174 12.6718C16.4048 12.39 16.535 12.0987 16.535 11.7486Z" fill="currentColor" />
                  </svg>
                </div>
              </div>

              {/* Video Call Button */}
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", right: "30px", width: "75px", height: "75px", color: "#007AFF" }}>
                <path d="M4.82117 19H13.7202C15.798 19 17.0414 17.7908 17.0414 15.7129V8.27859C17.0414 6.20925 15.798 5 13.7202 5H4.82117C2.83699 5 1.5 6.20925 1.5 8.27859V15.7129C1.5 17.7908 2.74332 19 4.82117 19ZM5.05962 17.7141C3.66302 17.7141 2.87105 16.9903 2.87105 15.517V8.48296C2.87105 7.00121 3.66302 6.27737 5.05962 6.27737H13.4818C14.8699 6.27737 15.6703 7.00121 15.6703 8.48296V15.517C15.6703 16.9903 14.8699 17.7141 13.4818 17.7141H5.05962ZM16.8455 9.61557V11.2336L20.899 7.88686C20.9756 7.82725 21.0267 7.78467 21.1034 7.78467C21.2056 7.78467 21.2481 7.86983 21.2481 7.98904V16.011C21.2481 16.1302 21.2056 16.2068 21.1034 16.2068C21.0267 16.2068 20.9756 16.1642 20.899 16.1131L16.8455 12.7664V14.3759L20.2603 17.2713C20.6009 17.5523 20.9756 17.7481 21.3248 17.7481C22.0742 17.7481 22.5681 17.1947 22.5681 16.4027V7.59733C22.5681 6.80535 22.0742 6.25183 21.3248 6.25183C20.9756 6.25183 20.6009 6.44769 20.2603 6.72871L16.8455 9.61557Z" fill="currentColor" />
              </svg>
            </div>
          </div>

          {/* Messages Container - Dark Mode */}
          <div style={{ position: "relative", display: "flex", flex: "1", flexDirection: "column", overflow: "auto", paddingLeft: "33px", paddingRight: "33px", paddingTop: "270px", backgroundColor: "#000000" }}>
            {/* Messages */}
            {messagesInCurrentBatch.map((msg, idx) => {
              const nextMsg = messagesInCurrentBatch[idx + 1];
              const isLastInSequence = !nextMsg || nextMsg.character !== msg.character;
              const bottomPadding = isLastInSequence ? "18px" : "3px";

              return (
                <div key={msg.index} style={{ display: "flex", flexDirection: "column", gap: "6px", paddingBottom: bottomPadding }}>
                  <MessageBubble
                    character={msg.character}
                    line={msg.line}
                    showTail={isLastInSequence}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Message Bubble Component
interface MessageBubbleProps {
  character: "PersonA" | "PersonB";
  line: string;
  showTail: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  character,
  line,
  showTail,
}) => {
  const isPersonA = character === 'PersonA';
  const bubbleColor = isPersonA ? '#007AFF' : '#3A3A3C';
  const justifyContent = isPersonA ? 'flex-end' : 'flex-start';

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "18px",
        justifyContent,
      }}
    >
      <div
        style={{
          position: "relative",
          display: "flex",
          maxWidth: "666px",
          borderRadius: "42px",
          paddingLeft: "30px",
          paddingRight: "30px",
          paddingTop: "18px",
          paddingBottom: "18px",
          wordBreak: "break-word",
          backgroundColor: bubbleColor,
        }}
      >
        <span
          style={{
            width: "100%",
            fontSize: "39px",
            lineHeight: "1.2",
            whiteSpace: "pre-wrap",
            color: "white",
          }}
        >
          {line}
        </span>

        {/* SVG tail */}
        {showTail && (
          isPersonA ? (
            <svg
              viewBox="0 0 17 21"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                position: "absolute",
                bottom: "-3px",
                right: "-12.846px",
                height: "54px",
                color: bubbleColor,
              }}
            >
              <path
                d="M16.8869 20.1846C11.6869 20.9846 6.55352 18.1212 4.88685 16.2879C6.60472 12.1914 -4.00107 2.24186 2.99893 2.24148C4.61754 2.24148 6 -1.9986 11.8869 1.1846C11.9081 2.47144 11.8869 6.92582 11.8869 7.6842C11.8869 18.1842 17.8869 19.5813 16.8869 20.1846Z"
                fill="currentColor"
              />
            </svg>
          ) : (
            <svg
              viewBox="0 0 17 21"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                position: "absolute",
                bottom: "-3px",
                left: "-12.846px",
                height: "54px",
                color: bubbleColor,
                transform: "scaleX(-1)",
              }}
            >
              <path
                d="M16.8869 20.1846C11.6869 20.9846 6.55352 18.1212 4.88685 16.2879C6.60472 12.1914 -4.00107 2.24186 2.99893 2.24148C4.61754 2.24148 6 -1.9986 11.8869 1.1846C11.9081 2.47144 11.8869 6.92582 11.8869 7.6842C11.8869 18.1842 17.8869 19.5813 16.8869 20.1846Z"
                fill="currentColor"
              />
            </svg>
          )
        )}
      </div>
    </div>
  );
};