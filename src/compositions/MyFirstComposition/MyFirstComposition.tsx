import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  Sequence,
} from "remotion";
import type { MyFirstCompositionProps } from "./MyFirstComposition.schema";

/**
 * MyFirstComposition - A sample Remotion composition demonstrating Bluma patterns
 *
 * Key patterns demonstrated:
 * 1. Spring animations with fps parameter (CRITICAL)
 * 2. Sequence timing (non-overlapping)
 * 3. Interpolation for smooth transitions
 * 4. Fade out at end of composition
 */
export const MyFirstComposition: React.FC<MyFirstCompositionProps> = ({
  title,
  subtitle,
  backgroundColor,
  textColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // ============================================
  // ANIMATION: Title scale-in with spring
  // CRITICAL: Always pass fps to spring()!
  // ============================================
  const titleScale = spring({
    frame,
    fps, // <-- REQUIRED! Without this, spring won't work correctly
    from: 0,
    to: 1,
    config: { damping: 12 },
  });

  // ============================================
  // ANIMATION: Fade in during first 30 frames
  // ============================================
  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: "clamp",
  });

  // ============================================
  // ANIMATION: Fade out at the end
  // ============================================
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 30, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: fadeOut,
      }}
    >
      {/* ============================================
          TITLE: Appears immediately with spring animation
          ============================================ */}
      <div
        style={{
          color: textColor,
          fontSize: 80,
          fontWeight: 700,
          fontFamily: "Poppins, sans-serif",
          transform: `scale(${titleScale})`,
          opacity,
          textAlign: "center",
          padding: "0 40px",
        }}
      >
        {title}
      </div>

      {/* ============================================
          SUBTITLE: Appears after title using Sequence

          IMPORTANT: Sequence timing must NOT overlap!
          This Sequence starts at frame 45, after the title
          animation completes (frames 0-30 for fade in).
          ============================================ */}
      {subtitle && (
        <Sequence from={45}>
          <SubtitleComponent text={subtitle} textColor={textColor} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/**
 * Subtitle sub-component
 *
 * Demonstrates how to create reusable animated components.
 * Note: useCurrentFrame() resets to 0 inside a Sequence!
 */
const SubtitleComponent: React.FC<{ text: string; textColor: string }> = ({
  text,
  textColor,
}) => {
  // Frame is relative to the Sequence start (frame 45 of parent = frame 0 here)
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Slide up animation
  const slideUp = spring({
    frame,
    fps, // <-- Always pass fps!
    from: 50,
    to: 0,
    config: { damping: 15 },
  });

  // Fade in
  const opacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        color: textColor,
        fontSize: 40,
        fontWeight: 400,
        fontFamily: "Poppins, sans-serif",
        transform: `translateY(${slideUp}px)`,
        opacity,
        marginTop: 20,
      }}
    >
      {text}
    </div>
  );
};

export default MyFirstComposition;
