import type { TokenSection } from "../spec.ts"

export default {
  key: "palette",
  tier: "primitive",
  title: "Palette",
  tokens: {
    "--ui-palette-chroma": {
      description:
        "Chroma of the palette source color, as a multiplier of `0.21`.",
    },
    "--ui-palette-hue": {
      description:
        "Hue of the palette source color in degrees. `222.8` (blue) by default, in both color schemes.",
    },
    "--ui-palette-hue-rotate-by": {
      description:
        "Hue drift per palette step in degrees: each step rotates one more time than the last, so `1` spreads 15° across the ramp. `.ui-critical`, `.ui-info`, `.ui-success` and `.ui-warning` use `1` for livelier tints; `.ui-neutral` and the brand palette `0`.",
    },
    "--ui-palette-source": {
      description: {
        note: "Set it to replace those two primitives. Any color works: the palette keeps its oklch hue, scales its chroma and sets the lightness per step. Write its hue as `var(--ui-palette-hue)`, like `oklch(0.5 0.13 var(--ui-palette-hue))`, and set the hue on `html`, so a `.ui-scope` with `--ui-palette-hue` still changes it. See [Palette](/guide/theming#palette).",
        unset:
          "`theme.palette.css` builds it from `--ui-palette-hue` and `--ui-palette-chroma`: `oklch(58% 0.105 222.8)` by default",
        what: "The source color the palette is derived from",
      },
      example: "oklch(0.58 calc(0.21 * 0.5) 240)",
      kind: "opt-in",
    },
    "--ui-gray-chroma": {
      description: "Chroma of the gray ramp. Raise it for tinted grays.",
    },
    "--ui-gray-hue": {
      description: "Hue of the gray ramp.",
    },
  },
} satisfies TokenSection
