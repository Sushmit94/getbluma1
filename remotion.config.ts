import { Config } from "@remotion/cli/config";

// Output configuration
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);

// Webpack configuration with optional Tailwind support
// Tailwind is loaded dynamically to allow `remotion --version` to work with global CLI
Config.overrideWebpackConfig((config) => {
  let enableTailwind: ((config: object) => object) | null = null;

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    enableTailwind = require("@remotion/tailwind-v4").enableTailwind;
  } catch {
    // Tailwind not available (e.g., when running global remotion --version)
  }

  const baseConfig = {
    ...config,
    watchOptions: {
      ignored: ["**/node_modules/**"],
      aggregateTimeout: 300,
    },
  };

  return enableTailwind ? enableTailwind(baseConfig) : baseConfig;
});

// Performance settings
Config.setConcurrency(4);
Config.setDelayRenderTimeoutInMilliseconds(120000);
