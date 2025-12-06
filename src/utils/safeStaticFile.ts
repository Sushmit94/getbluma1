/**
 * Safe staticFile wrapper that prevents crashes on empty paths
 *
 * Remotion's built-in staticFile() validates null and undefined, but NOT empty strings.
 * When staticFile("") is called, it returns `{staticBase}/` which causes image loading to fail.
 *
 * This wrapper returns a transparent 1x1 pixel for empty/invalid paths instead of crashing.
 */

import { staticFile as originalStaticFile } from "remotion";

/**
 * Transparent 1x1 GIF pixel - used as fallback for empty/invalid paths
 * This prevents render crashes while making the issue visible via console warning
 */
const TRANSPARENT_PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * Safe wrapper around Remotion's staticFile function
 * Returns a transparent pixel for empty/invalid paths instead of crashing
 *
 * @param path - The path to the static file (relative to public/)
 * @returns The static file URL, or transparent pixel if path is empty/invalid
 *
 * @example
 * // These will return transparent pixel instead of crashing:
 * safeStaticFile("")
 * safeStaticFile("   ")
 * safeStaticFile(null)
 * safeStaticFile(undefined)
 * safeStaticFile("characters/")  // Path ending with /
 */
export function safeStaticFile(path: string | null | undefined): string {
  // Check for empty, null, undefined, or whitespace-only paths
  if (!path || (typeof path === "string" && path.trim() === "")) {
    console.warn("[safeStaticFile] Empty path intercepted - returning transparent pixel");
    return TRANSPARENT_PIXEL;
  }

  // Check for paths that end with "/" without a filename
  if (typeof path === "string" && path.endsWith("/") && !path.startsWith("http")) {
    console.warn(`[safeStaticFile] Path ending with "/" intercepted: "${path}" - returning transparent pixel`);
    return TRANSPARENT_PIXEL;
  }

  // Valid path - pass through to original staticFile
  return originalStaticFile(path);
}

/**
 * Helper to safely get a src URL for <Img> or <Video> components
 * Handles both remote URLs (http/https) and local paths (via staticFile)
 * Returns transparent pixel for empty/invalid paths
 *
 * @param path - The path or URL to the asset
 * @returns The asset URL ready to use in src prop
 *
 * @example
 * // In a component:
 * <Img src={getSafeSrc(characterImagePath)} />
 * <OffthreadVideo src={getSafeSrc(videoPath)} />
 */
export function getSafeSrc(path: string | null | undefined): string {
  // Check for empty/invalid paths first
  if (!path || (typeof path === "string" && path.trim() === "")) {
    console.warn("[getSafeSrc] Empty path intercepted - returning transparent pixel");
    return TRANSPARENT_PIXEL;
  }

  // Remote URLs - return as-is
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  // Data URLs - return as-is
  if (path.startsWith("data:")) {
    return path;
  }

  // Local paths - use safeStaticFile
  return safeStaticFile(path);
}

// Re-export the transparent pixel for components that need it directly
export { TRANSPARENT_PIXEL };
