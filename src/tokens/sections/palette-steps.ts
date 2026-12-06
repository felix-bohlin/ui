import type { TokenSection } from "../spec.ts"

export default {
  describe: ({ family, lightness, step }) =>
    family === "color"
      ? `Step ${step} of the palette, at ${lightness} lightness.`
      : `Step ${step} of the gray palette: the lightness of \`--ui-color-${step}\` at \`--ui-gray-chroma\` and \`--ui-gray-hue\`.`,
  key: "palette-steps",
  note: "The 16 steps `core/theme.palette.css` derives from `--ui-palette-source` on `:root`, `.ui-scope` and every severity scope, and the grays at their lightness. Components read the palette tokens, not the steps.",
  source: "palette",
  tier: "scale",
  title: "Palette steps",
} satisfies TokenSection
