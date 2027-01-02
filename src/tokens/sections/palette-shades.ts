import { SURFACES, type TokenSection } from "../spec.ts"

export default {
  key: "palette-shades",
  tier: "global",
  title: "Palette shades",
  tokens: {
    "--ui-palette-accent": {
      description:
        "The accent shade of the current palette: `Callout` icons and outlined borders. Stronger with more contrast. The severity `Chip` dot reads it. Re-derived inside every severity scope, so `.ui-success` gets a green one.",
    },
    "--ui-palette-border": {
      description:
        "The border shade of the current palette: tonal `Callout` borders. Stronger with more contrast. Severity `Chip` borders read it. Re-derived inside every severity scope.",
    },
    "--ui-palette-fill": {
      description:
        "The current palette as a fill under `--ui-on-fill` text: palette step 9 with its lightness capped like the intent fills, and darker with more contrast until the text reaches 7:1. The `accent` `Badge`. Re-derived inside every severity scope and `.ui-scope`.",
    },
    "--ui-palette-strong": {
      description:
        "The strongest shade of the current palette, the darkest in light mode and the lightest in dark mode, with the most contrast against the page: `Callout` text, the default `Button` fill when `--ui-button-accent` is unset. Severity `Chip` text reads it. Re-derived inside every severity scope.",
    },
    "--ui-palette-on-strong": {
      description: "Text color on `--ui-palette-strong`.",
      promise: {
        against: ["--ui-palette-strong"],
        ratio: 4.5,
      },
    },
    "--ui-palette-text": {
      description:
        "A readable text shade of the current palette, light enough in dark mode to read as text. Darker in light mode and lighter in dark mode with more contrast. Re-derived inside every severity scope.",
      promise: {
        against: SURFACES,
        ratio: 4.5,
      },
    },
    "--ui-palette-tonal": {
      description:
        "The tonal fill of the current palette: primary and critical tonal buttons when `--ui-primary-tonal` is unset. Stronger with more contrast. Re-derived inside every severity scope.",
    },
    "--ui-palette-on-tonal": {
      description: "Text color on `--ui-palette-tonal`.",
      promise: {
        against: ["--ui-palette-tonal"],
        ratio: 4.5,
      },
    },
    "--ui-palette-tonal-subtle": {
      description:
        "A faint fill of the current palette: tonal severity `Callout`s. Tonal severity `Chip`s read it. Re-derived inside every severity scope.",
    },
  },
} satisfies TokenSection
