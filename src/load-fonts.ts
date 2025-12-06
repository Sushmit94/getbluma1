import { delayRender, continueRender, staticFile } from 'remotion';

// Font family name exports for use in components
// Actual font loading is done via CSS @font-face in load-fonts.css

export const PIXELIFY_SANS = "Pixelify Sans";
export const POPPINS = "Poppins";
export const TIKTOK_SANS = "TikTok Sans";
export const LUCKIEST_GUY = "Luckiest Guy";
export const KRABBY_PATTY = "Krabby Patty";
export const FACULTY_GLYPHIC = "Faculty Glyphic";
export const NATIONAL_PARK = "National Park";
export const INTER = "Inter";
export const PUBLIC_SANS = "Public Sans";
export const GG_SANS = "gg sans"; // Discord's official font
export const LEXEND = "Lexend";
export const BOOGALOO = "Boogaloo";
export const GABARITO = "Gabarito";
export const ALATA = "Alata";
export const STACK_SANS_HEADLINE = "Stack Sans Headline";
export const CHIRP = "Chirp"; // Twitter's official font

const fontTimeoutEnv =
  typeof process !== "undefined" ? process.env?.REMOTION_FONT_TIMEOUT_MS : undefined;
const parsedFontTimeout = Number.parseInt(fontTimeoutEnv ?? "", 10);
const FONT_LOAD_TIMEOUT_MS = Number.isFinite(parsedFontTimeout) && parsedFontTimeout > 0
  ? parsedFontTimeout
  : 15000;

const loadFontFaceWithTimeout = ({
  label,
  fontFace,
  fontUrl,
  timeoutMs,
}: {
  label: string;
  fontFace: FontFace;
  fontUrl: string;
  timeoutMs?: number;
}) => {
  const waitLabel = `Loading ${label}`;
  const waitHandle = delayRender(waitLabel);
  const effectiveTimeout = timeoutMs ?? FONT_LOAD_TIMEOUT_MS;
  let finished = false;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const finalize = (reason: "success" | "error" | "timeout") => {
    if (finished) {
      return;
    }
    finished = true;
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
    if (reason === "timeout") {
      console.warn(`[Font Loading] ⏳ ${label} not loaded after ${effectiveTimeout}ms. Continuing render to avoid timeout.`);
    }
    continueRender(waitHandle);
  };

  timeoutId = setTimeout(() => {
    finalize("timeout");
  }, effectiveTimeout);

  fontFace
    .load()
    .then(() => {
      document.fonts.add(fontFace);
      console.log(`[Font Loading] ✅ ${label} loaded successfully`);
      finalize("success");
    })
    .catch((err) => {
      console.error(`[Font Loading] ❌ ${label} failed to load:`, err);
      console.error("[Font Loading] Font URL attempted:", fontUrl);
      finalize("error");
    });
};

// =============================================================================
// CRITICAL: Use manual FontFace API with delayRender() for Lambda compatibility
// This blocks rendering until fonts are loaded, preventing default font fallback
// =============================================================================

const ENABLE_PIXELIFY_PRELOAD =
  typeof process !== "undefined"
    ? process.env?.ENABLE_PIXELIFY_FONT_PRELOAD === "true"
    : false;

// Pixelify Sans is primarily used for legacy templates. If the font file fails
// to load, skip blocking the entire render. Only attempt to load it when the
// browser FontFace API is available and opt-in flag is enabled; otherwise rely
// on the CSS fallback.
if (ENABLE_PIXELIFY_PRELOAD && typeof FontFace !== "undefined" && typeof window !== "undefined") {
  try {
    const pixelifySansUrl = staticFile("fonts/Pixelify_Sans/static/PixelifySans-Bold.ttf");
    console.log("[Font Loading] Starting Pixelify Sans Bold from:", pixelifySansUrl);

    const pixelifySansFont = new FontFace(
      PIXELIFY_SANS,
      `url('${pixelifySansUrl}') format('truetype')`,
      { weight: "700", style: "normal" }
    );

    loadFontFaceWithTimeout({
      label: "Pixelify Sans Bold",
      fontFace: pixelifySansFont,
      fontUrl: pixelifySansUrl,
    });
  } catch (error) {
    console.warn("[Font Loading] Skipping Pixelify Sans Bold preload:", error);
  }
} else if (!ENABLE_PIXELIFY_PRELOAD) {
  console.log("[Font Loading] Skipping Pixelify Sans Bold preload (opt-in flag disabled).");
} else {
  console.warn("[Font Loading] FontFace API not available, skipping Pixelify Sans Bold preload.");
}

// Block rendering for Poppins Regular
const waitForPoppinsRegular = delayRender("Loading Poppins Regular");
const poppinsRegularUrl = staticFile("fonts/Poppins/Poppins-Regular.ttf");

console.log("[Font Loading] Starting Poppins Regular from:", poppinsRegularUrl);

const poppinsRegularFont = new FontFace(
  POPPINS,
  `url('${poppinsRegularUrl}') format('truetype')`,
  { weight: "400", style: "normal" }
);

poppinsRegularFont
  .load()
  .then(() => {
    document.fonts.add(poppinsRegularFont);
    console.log("[Font Loading] ✅ Poppins Regular loaded successfully");
    continueRender(waitForPoppinsRegular);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Poppins Regular failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", poppinsRegularUrl);
    continueRender(waitForPoppinsRegular);
  });

// Block rendering for Poppins Bold
const waitForPoppinsBold = delayRender("Loading Poppins Bold");
const poppinsBoldUrl = staticFile("fonts/Poppins/Poppins-Bold.ttf");

console.log("[Font Loading] Starting Poppins Bold from:", poppinsBoldUrl);

const poppinsBoldFont = new FontFace(
  POPPINS,
  `url('${poppinsBoldUrl}') format('truetype')`,
  { weight: "700", style: "normal" }
);

poppinsBoldFont
  .load()
  .then(() => {
    document.fonts.add(poppinsBoldFont);
    console.log("[Font Loading] ✅ Poppins Bold loaded successfully");
    continueRender(waitForPoppinsBold);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Poppins Bold failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", poppinsBoldUrl);
    continueRender(waitForPoppinsBold);
  });

// ✅ TikTok Sans font files are valid TTF files (verified Oct 30, 2024)

// Block rendering for TikTok Sans Regular
const waitForTikTokSansRegular = delayRender("Loading TikTok Sans Regular");
const tikTokSansRegularUrl = staticFile("fonts/TikTok Sans/TikTokSans-Regular.ttf");

console.log("[Font Loading] Starting TikTok Sans Regular from:", tikTokSansRegularUrl);

const tikTokSansRegularFont = new FontFace(
  TIKTOK_SANS,
  `url('${tikTokSansRegularUrl}') format('truetype')`,
  { weight: "400", style: "normal" }
);

tikTokSansRegularFont
  .load()
  .then(() => {
    document.fonts.add(tikTokSansRegularFont);
    console.log("[Font Loading] ✅ TikTok Sans Regular loaded successfully");
    continueRender(waitForTikTokSansRegular);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ TikTok Sans Regular failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", tikTokSansRegularUrl);
    continueRender(waitForTikTokSansRegular);
  });

// Block rendering for TikTok Sans Bold
const waitForTikTokSansBold = delayRender("Loading TikTok Sans Bold");
const tikTokSansBoldUrl = staticFile("fonts/TikTok Sans/TikTokSans-Bold.ttf");

console.log("[Font Loading] Starting TikTok Sans Bold from:", tikTokSansBoldUrl);

const tikTokSansBoldFont = new FontFace(
  TIKTOK_SANS,
  `url('${tikTokSansBoldUrl}') format('truetype')`,
  { weight: "700", style: "normal" }
);

tikTokSansBoldFont
  .load()
  .then(() => {
    document.fonts.add(tikTokSansBoldFont);
    console.log("[Font Loading] ✅ TikTok Sans Bold loaded successfully");
    continueRender(waitForTikTokSansBold);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ TikTok Sans Bold failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", tikTokSansBoldUrl);
    continueRender(waitForTikTokSansBold);
  });

// Block rendering for Luckiest Guy Regular
const waitForLuckiestGuy = delayRender("Loading Luckiest Guy");
const luckiestGuyUrl = staticFile("fonts/Luckiest Guy/luckiestguy.ttf");

console.log("[Font Loading] Starting Luckiest Guy from:", luckiestGuyUrl);

const luckiestGuyFont = new FontFace(
  LUCKIEST_GUY,
  `url('${luckiestGuyUrl}') format('truetype')`,
  { weight: "400", style: "normal" }
);

luckiestGuyFont
  .load()
  .then(() => {
    document.fonts.add(luckiestGuyFont);
    console.log("[Font Loading] ✅ Luckiest Guy loaded successfully");
    continueRender(waitForLuckiestGuy);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Luckiest Guy failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", luckiestGuyUrl);
    continueRender(waitForLuckiestGuy);
  });

// Block rendering for Faculty Glyphic Regular
const waitForFacultyGlyphic = delayRender("Loading Faculty Glyphic");
const facultyGlyphicUrl = staticFile("fonts/Faculty Glyphic/faculty-glyphic-latin-400-normal.ttf");

console.log("[Font Loading] Starting Faculty Glyphic from:", facultyGlyphicUrl);

const facultyGlyphicFont = new FontFace(
  FACULTY_GLYPHIC,
  `url('${facultyGlyphicUrl}') format('truetype')`,
  { weight: "400", style: "normal" }
);

facultyGlyphicFont
  .load()
  .then(() => {
    document.fonts.add(facultyGlyphicFont);
    console.log("[Font Loading] ✅ Faculty Glyphic loaded successfully");
    continueRender(waitForFacultyGlyphic);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Faculty Glyphic failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", facultyGlyphicUrl);
    continueRender(waitForFacultyGlyphic);
  });

// Block rendering for National Park Regular
const waitForNationalPark = delayRender("Loading National Park Regular");
const nationalParkUrl = staticFile("fonts/National Park/NationalPark-Regular.ttf");

console.log("[Font Loading] Starting National Park Regular from:", nationalParkUrl);

const nationalParkFont = new FontFace(
  NATIONAL_PARK,
  `url('${nationalParkUrl}') format('truetype')`,
  { weight: "400", style: "normal" }
);

nationalParkFont
  .load()
  .then(() => {
    document.fonts.add(nationalParkFont);
    console.log("[Font Loading] ✅ National Park Regular loaded successfully");
    continueRender(waitForNationalPark);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ National Park Regular failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", nationalParkUrl);
    continueRender(waitForNationalPark);
  });

// Block rendering for Inter Regular
const waitForInter = delayRender("Loading Inter Regular");
const interUrl = staticFile("fonts/Inter/static/Inter_18pt-Regular.ttf");

console.log("[Font Loading] Starting Inter Regular from:", interUrl);

const interFont = new FontFace(
  INTER,
  `url('${interUrl}') format('truetype')`,
  { weight: "400", style: "normal" }
);

interFont
  .load()
  .then(() => {
    document.fonts.add(interFont);
    console.log("[Font Loading] ✅ Inter Regular loaded successfully");
    continueRender(waitForInter);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Inter Regular failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", interUrl);
    continueRender(waitForInter);
  });

// Block rendering for Inter Light
const waitForInterLight = delayRender("Loading Inter Light");
const interLightUrl = staticFile("fonts/Inter/static/Inter_18pt-Light.ttf");

console.log("[Font Loading] Starting Inter Light from:", interLightUrl);

const interLightFont = new FontFace(
  INTER,
  `url('${interLightUrl}') format('truetype')`,
  { weight: "300", style: "normal" }
);

interLightFont
  .load()
  .then(() => {
    document.fonts.add(interLightFont);
    console.log("[Font Loading] ✅ Inter Light loaded successfully");
    continueRender(waitForInterLight);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Inter Light failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", interLightUrl);
    continueRender(waitForInterLight);
  });

// Block rendering for Public Sans Thin (100)
const waitForPublicSansThin = delayRender("Loading Public Sans Thin");
const publicSansThinUrl = staticFile("fonts/Public Sans/PublicSans-Thin.ttf");

console.log("[Font Loading] Starting Public Sans Thin from:", publicSansThinUrl);

const publicSansThinFont = new FontFace(
  PUBLIC_SANS,
  `url('${publicSansThinUrl}') format('truetype')`,
  { weight: "100", style: "normal" }
);

publicSansThinFont
  .load()
  .then(() => {
    document.fonts.add(publicSansThinFont);
    console.log("[Font Loading] ✅ Public Sans Thin loaded successfully");
    continueRender(waitForPublicSansThin);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Public Sans Thin failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", publicSansThinUrl);
    continueRender(waitForPublicSansThin);
  });

// Block rendering for Public Sans ExtraLight (200)
const waitForPublicSansExtraLight = delayRender("Loading Public Sans ExtraLight");
const publicSansExtraLightUrl = staticFile("fonts/Public Sans/PublicSans-ExtraLight.ttf");

console.log("[Font Loading] Starting Public Sans ExtraLight from:", publicSansExtraLightUrl);

const publicSansExtraLightFont = new FontFace(
  PUBLIC_SANS,
  `url('${publicSansExtraLightUrl}') format('truetype')`,
  { weight: "200", style: "normal" }
);

publicSansExtraLightFont
  .load()
  .then(() => {
    document.fonts.add(publicSansExtraLightFont);
    console.log("[Font Loading] ✅ Public Sans ExtraLight loaded successfully");
    continueRender(waitForPublicSansExtraLight);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Public Sans ExtraLight failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", publicSansExtraLightUrl);
    continueRender(waitForPublicSansExtraLight);
  });

// Block rendering for Public Sans Light (300)
const waitForPublicSansLight = delayRender("Loading Public Sans Light");
const publicSansLightUrl = staticFile("fonts/Public Sans/PublicSans-Light.ttf");

console.log("[Font Loading] Starting Public Sans Light from:", publicSansLightUrl);

const publicSansLightFont = new FontFace(
  PUBLIC_SANS,
  `url('${publicSansLightUrl}') format('truetype')`,
  { weight: "300", style: "normal" }
);

publicSansLightFont
  .load()
  .then(() => {
    document.fonts.add(publicSansLightFont);
    console.log("[Font Loading] ✅ Public Sans Light loaded successfully");
    continueRender(waitForPublicSansLight);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Public Sans Light failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", publicSansLightUrl);
    continueRender(waitForPublicSansLight);
  });

// Block rendering for Public Sans Regular (400)
const waitForPublicSans = delayRender("Loading Public Sans Regular");
const publicSansUrl = staticFile("fonts/Public Sans/PublicSans-Regular.ttf");

console.log("[Font Loading] Starting Public Sans Regular from:", publicSansUrl);

const publicSansFont = new FontFace(
  PUBLIC_SANS,
  `url('${publicSansUrl}') format('truetype')`,
  { weight: "400", style: "normal" }
);

publicSansFont
  .load()
  .then(() => {
    document.fonts.add(publicSansFont);
    console.log("[Font Loading] ✅ Public Sans Regular loaded successfully");
    continueRender(waitForPublicSans);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Public Sans Regular failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", publicSansUrl);
    continueRender(waitForPublicSans);
  });

// Block rendering for Public Sans Medium (500)
const waitForPublicSansMedium = delayRender("Loading Public Sans Medium");
const publicSansMediumUrl = staticFile("fonts/Public Sans/PublicSans-Medium.ttf");

console.log("[Font Loading] Starting Public Sans Medium from:", publicSansMediumUrl);

const publicSansMediumFont = new FontFace(
  PUBLIC_SANS,
  `url('${publicSansMediumUrl}') format('truetype')`,
  { weight: "500", style: "normal" }
);

publicSansMediumFont
  .load()
  .then(() => {
    document.fonts.add(publicSansMediumFont);
    console.log("[Font Loading] ✅ Public Sans Medium loaded successfully");
    continueRender(waitForPublicSansMedium);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Public Sans Medium failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", publicSansMediumUrl);
    continueRender(waitForPublicSansMedium);
  });

// Block rendering for Public Sans SemiBold (600)
const waitForPublicSansSemiBold = delayRender("Loading Public Sans SemiBold");
const publicSansSemiBoldUrl = staticFile("fonts/Public Sans/PublicSans-SemiBold.ttf");

console.log("[Font Loading] Starting Public Sans SemiBold from:", publicSansSemiBoldUrl);

const publicSansSemiBoldFont = new FontFace(
  PUBLIC_SANS,
  `url('${publicSansSemiBoldUrl}') format('truetype')`,
  { weight: "600", style: "normal" }
);

publicSansSemiBoldFont
  .load()
  .then(() => {
    document.fonts.add(publicSansSemiBoldFont);
    console.log("[Font Loading] ✅ Public Sans SemiBold loaded successfully");
    continueRender(waitForPublicSansSemiBold);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Public Sans SemiBold failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", publicSansSemiBoldUrl);
    continueRender(waitForPublicSansSemiBold);
  });

// Block rendering for Public Sans Bold (700)
const waitForPublicSansBold = delayRender("Loading Public Sans Bold");
const publicSansBoldUrl = staticFile("fonts/Public Sans/PublicSans-Bold.ttf");

console.log("[Font Loading] Starting Public Sans Bold from:", publicSansBoldUrl);

const publicSansBoldFont = new FontFace(
  PUBLIC_SANS,
  `url('${publicSansBoldUrl}') format('truetype')`,
  { weight: "700", style: "normal" }
);

publicSansBoldFont
  .load()
  .then(() => {
    document.fonts.add(publicSansBoldFont);
    console.log("[Font Loading] ✅ Public Sans Bold loaded successfully");
    continueRender(waitForPublicSansBold);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Public Sans Bold failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", publicSansBoldUrl);
    continueRender(waitForPublicSansBold);
  });

// Block rendering for Lexend Black (900)
const waitForLexendBlack = delayRender("Loading Lexend Black");
const lexendBlackUrl = staticFile("fonts/Lexend-Black.ttf");

console.log("[Font Loading] Starting Lexend Black from:", lexendBlackUrl);

const lexendBlackFont = new FontFace(
  LEXEND,
  `url('${lexendBlackUrl}') format('truetype')`,
  { weight: "900", style: "normal" }
);

lexendBlackFont
  .load()
  .then(() => {
    document.fonts.add(lexendBlackFont);
    console.log("[Font Loading] ✅ Lexend Black loaded successfully");
    continueRender(waitForLexendBlack);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Lexend Black failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", lexendBlackUrl);
    continueRender(waitForLexendBlack);
  });

// Block rendering for Boogaloo Regular (400)
const waitForBoogaloo = delayRender("Loading Boogaloo Regular");
const boogalooUrl = staticFile("fonts/Boogaloo/Boogaloo-Regular.ttf");

console.log("[Font Loading] Starting Boogaloo Regular from:", boogalooUrl);

const boogalooFont = new FontFace(
  BOOGALOO,
  `url('${boogalooUrl}') format('truetype')`,
  { weight: "400", style: "normal" }
);

boogalooFont
  .load()
  .then(() => {
    document.fonts.add(boogalooFont);
    console.log("[Font Loading] ✅ Boogaloo Regular loaded successfully");
    continueRender(waitForBoogaloo);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Boogaloo Regular failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", boogalooUrl);
    continueRender(waitForBoogaloo);
  });

// Block rendering for Gabarito (Variable Font - supports 400-900)
const waitForGabarito = delayRender("Loading Gabarito");
const gabaritoUrl = staticFile("fonts/Gabarito/Gabarito-Variable.ttf");

console.log("[Font Loading] Starting Gabarito Variable from:", gabaritoUrl);

const gabaritoFont = new FontFace(
  GABARITO,
  `url('${gabaritoUrl}') format('truetype-variations')`,
  { weight: "400 900", style: "normal" }
);

gabaritoFont
  .load()
  .then(() => {
    document.fonts.add(gabaritoFont);
    console.log("[Font Loading] ✅ Gabarito Black loaded successfully");
    continueRender(waitForGabarito);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Gabarito Black failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", gabaritoUrl);
    continueRender(waitForGabarito);
  });

// Block rendering for Alata Regular (400)
const waitForAlata = delayRender("Loading Alata Regular");
const alataUrl = staticFile("fonts/Alata/Alata-Regular.ttf");

console.log("[Font Loading] Starting Alata Regular from:", alataUrl);

const alataFont = new FontFace(
  ALATA,
  `url('${alataUrl}') format('truetype')`,
  { weight: "400", style: "normal" }
);

alataFont
  .load()
  .then(() => {
    document.fonts.add(alataFont);
    console.log("[Font Loading] ✅ Alata Regular loaded successfully");
    continueRender(waitForAlata);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Alata Regular failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", alataUrl);
    continueRender(waitForAlata);
  });

// Block rendering for Stack Sans Headline Bold (700)
const waitForStackSansHeadline = delayRender("Loading Stack Sans Headline Bold");
const stackSansHeadlineUrl = staticFile("fonts/StackSansHeadline/StackSansHeadline-Bold.ttf");

console.log("[Font Loading] Starting Stack Sans Headline Bold from:", stackSansHeadlineUrl);

const stackSansHeadlineFont = new FontFace(
  STACK_SANS_HEADLINE,
  `url('${stackSansHeadlineUrl}') format('truetype')`,
  { weight: "700", style: "normal" }
);

stackSansHeadlineFont
  .load()
  .then(() => {
    document.fonts.add(stackSansHeadlineFont);
    console.log("[Font Loading] ✅ Stack Sans Headline Bold loaded successfully");
    continueRender(waitForStackSansHeadline);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ Stack Sans Headline Bold failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", stackSansHeadlineUrl);
    continueRender(waitForStackSansHeadline);
  });

// Block rendering for GG Sans Regular (Discord font)
const waitForGGSansRegular = delayRender("Loading GG Sans Regular");
const ggSansRegularUrl = staticFile("fonts/GGSans/gg sans Regular.ttf");

console.log("[Font Loading] Starting GG Sans Regular from:", ggSansRegularUrl);

const ggSansRegularFont = new FontFace(
  GG_SANS,
  `url('${ggSansRegularUrl}') format('truetype')`,
  { weight: "400", style: "normal" }
);

ggSansRegularFont
  .load()
  .then(() => {
    document.fonts.add(ggSansRegularFont);
    console.log("[Font Loading] ✅ GG Sans Regular loaded successfully");
    continueRender(waitForGGSansRegular);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ GG Sans Regular failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", ggSansRegularUrl);
    continueRender(waitForGGSansRegular);
  });

// Block rendering for GG Sans Medium
const waitForGGSansMedium = delayRender("Loading GG Sans Medium");
const ggSansMediumUrl = staticFile("fonts/GGSans/gg sans Medium.ttf");

console.log("[Font Loading] Starting GG Sans Medium from:", ggSansMediumUrl);

const ggSansMediumFont = new FontFace(
  GG_SANS,
  `url('${ggSansMediumUrl}') format('truetype')`,
  { weight: "500", style: "normal" }
);

ggSansMediumFont
  .load()
  .then(() => {
    document.fonts.add(ggSansMediumFont);
    console.log("[Font Loading] ✅ GG Sans Medium loaded successfully");
    continueRender(waitForGGSansMedium);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ GG Sans Medium failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", ggSansMediumUrl);
    continueRender(waitForGGSansMedium);
  });

// Block rendering for GG Sans Semibold
const waitForGGSansSemibold = delayRender("Loading GG Sans Semibold");
const ggSansSemiboldUrl = staticFile("fonts/GGSans/gg sans Semibold.ttf");

console.log("[Font Loading] Starting GG Sans Semibold from:", ggSansSemiboldUrl);

const ggSansSemiboldFont = new FontFace(
  GG_SANS,
  `url('${ggSansSemiboldUrl}') format('truetype')`,
  { weight: "600", style: "normal" }
);

ggSansSemiboldFont
  .load()
  .then(() => {
    document.fonts.add(ggSansSemiboldFont);
    console.log("[Font Loading] ✅ GG Sans Semibold loaded successfully");
    continueRender(waitForGGSansSemibold);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ GG Sans Semibold failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", ggSansSemiboldUrl);
    continueRender(waitForGGSansSemibold);
  });

// Block rendering for GG Sans Bold
const waitForGGSansBold = delayRender("Loading GG Sans Bold");
const ggSansBoldUrl = staticFile("fonts/GGSans/gg sans Bold.ttf");

console.log("[Font Loading] Starting GG Sans Bold from:", ggSansBoldUrl);

const ggSansBoldFont = new FontFace(
  GG_SANS,
  `url('${ggSansBoldUrl}') format('truetype')`,
  { weight: "700", style: "normal" }
);

ggSansBoldFont
  .load()
  .then(() => {
    document.fonts.add(ggSansBoldFont);
    console.log("[Font Loading] ✅ GG Sans Bold loaded successfully");
    continueRender(waitForGGSansBold);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ GG Sans Bold failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", ggSansBoldUrl);
    continueRender(waitForGGSansBold);
  });

// Load Chirp fonts (Twitter's official font)
// Regular weight (400)
const chirpRegularUrl = staticFile("Chirp-Regular.ttf");
const chirpRegularFont = new FontFace(
  CHIRP,
  `url('${chirpRegularUrl}') format('truetype')`,
  { weight: "400", style: "normal" }
);

loadFontFaceWithTimeout({
  label: "Chirp Regular",
  fontFace: chirpRegularFont,
  fontUrl: chirpRegularUrl,
});

// Medium weight (500)
const chirpMediumUrl = staticFile("Chirp-Medium.ttf");
const chirpMediumFont = new FontFace(
  CHIRP,
  `url('${chirpMediumUrl}') format('truetype')`,
  { weight: "500", style: "normal" }
);

loadFontFaceWithTimeout({
  label: "Chirp Medium",
  fontFace: chirpMediumFont,
  fontUrl: chirpMediumUrl,
});

// Bold weight (700)
const chirpBoldUrl = staticFile("Chirp-Bold.ttf");
const chirpBoldFont = new FontFace(
  CHIRP,
  `url('${chirpBoldUrl}') format('truetype')`,
  { weight: "700", style: "normal" }
);

loadFontFaceWithTimeout({
  label: "Chirp Bold",
  fontFace: chirpBoldFont,
  fontUrl: chirpBoldUrl,
});

// Heavy weight (800)
const chirpHeavyUrl = staticFile("Chirp-Heavy.ttf");
const chirpHeavyFont = new FontFace(
  CHIRP,
  `url('${chirpHeavyUrl}') format('truetype')`,
  { weight: "800", style: "normal" }
);

loadFontFaceWithTimeout({
  label: "Chirp Heavy",
  fontFace: chirpHeavyFont,
  fontUrl: chirpHeavyUrl,
});

// Block rendering for PT Serif Bold (700)
const waitForPTSerifBold = delayRender("Loading PT Serif Bold");
const ptSerifBoldUrl = staticFile("fonts/PTSerif-Bold/PTSerif-Bold.ttf");

console.log("[Font Loading] Starting PT Serif Bold from:", ptSerifBoldUrl);

const ptSerifBoldFont = new FontFace(
  "PT Serif",
  `url('${ptSerifBoldUrl}') format('truetype')`,
  { weight: "700", style: "normal" }
);

ptSerifBoldFont
  .load()
  .then(() => {
    document.fonts.add(ptSerifBoldFont);
    console.log("[Font Loading] ✅ PT Serif Bold loaded successfully");
    continueRender(waitForPTSerifBold);
  })
  .catch((err) => {
    console.error("[Font Loading] ❌ PT Serif Bold failed to load:", err);
    console.error("[Font Loading] Font URL attempted:", ptSerifBoldUrl);
    continueRender(waitForPTSerifBold);
  });

console.log("[Font Loading] All font loading initiated - rendering blocked until complete");
export const PT_SERIF = "PT Serif";
export const YDGOTHIC_540_PRO = "YDGothic 540 Pro";
export const YDGOTHIC_530_PRO = "YDGothic 530 Pro";
export const YDGOTHIC_520_PRO = "YDGothic 520 Pro";
export const YDGOTHIC_500_W36_50 = "YDGothic 500 W36 50";
export const SF_PRO_DISPLAY = "SF Pro Display";
export const MONTSERRAT = POPPINS; // Montserrat font files don't exist - fallback to Poppins
