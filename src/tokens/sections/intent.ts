import { SURFACES, type TokenSection } from "../spec.ts"

export default {
  key: "intent",
  tier: "global",
  title: "Intent tokens",
  tokens: {
    "--ui-critical": {
      description:
        "Severity color for errors and destructive actions. A red at hue 25 by default.",
    },
    "--ui-critical-text": {
      description:
        "Critical as a text color: the `.ui-critical` items of a `Menu`, a `.ui-critical` `Button` with no variant or `.ui-outlined`, and `del` and `.ui-del` text. `--ui-critical` with its lightness limited so it reads as text on every surface.",
      promise: {
        against: SURFACES,
        ratio: 4.5,
      },
    },
    "--ui-info": {
      description:
        "Severity color for informational messages, and the dotted underline of `abbr`, `dfn`, `.ui-abbr` and `.ui-dfn`. A blue at hue 240 by default, the same blue as the `.ui-info` palette.",
    },
    "--ui-info-text": {
      description:
        "Info as a text color, for informational text outside an `.ui-info` scope. `--ui-info` with its lightness limited so it reads as text on every surface.",
      promise: {
        against: SURFACES,
        ratio: 4.5,
      },
    },
    "--ui-invalid": {
      description:
        "Color for invalid field borders, fills and outlines. Lighter in dark mode with more contrast, so invalid borders stand out from the page.",
    },
    "--ui-invalid-text": {
      description:
        "Color for validation messages and invalid labels. `--ui-invalid` with its lightness limited so it reads as text on every surface, so it stays readable where `--ui-invalid` is lighter for borders.",
      promise: {
        against: SURFACES,
        ratio: 4.5,
      },
    },
    "--ui-neutral": {
      description:
        "Severity color for neutral messages. `--ui-gray-hue` and `--ui-gray-chroma` at `0.53`, the lightness of `--ui-gray-9`, darker in light mode with more contrast. The `.ui-neutral` scope derives its palette from its hue and chroma.",
    },
    "--ui-neutral-text": {
      description:
        "Neutral as a text color, for neutral text outside an `.ui-neutral` scope. `--ui-neutral` with its lightness limited so it reads as text on every surface.",
      promise: {
        against: SURFACES,
        ratio: 4.5,
      },
    },
    "--ui-success": {
      description:
        "Severity color for success messages. A green at hue 145 by default.",
    },
    "--ui-success-text": {
      description:
        "Success as a text color, for success text outside an `.ui-success` scope, and `ins` and `.ui-ins` text. `--ui-success` with its lightness limited so it reads as text on every surface.",
      promise: {
        against: SURFACES,
        ratio: 4.5,
      },
    },
    "--ui-warning": {
      description:
        "Severity color for warnings, an orange at hue 75 by default. Unlike the other severities it keeps its lightness with more contrast, so the `Meter` warning bar and the `Rating` stars keep their contrast with the surface: `--ui-warning-fill` gets lighter for its dark `--ui-on-warning` text instead, and `--ui-warning-text` gets the stricter lightness limits.",
    },
    "--ui-on-warning": {
      description:
        "Text color on `--ui-warning-fill`: the warning `Badge`. White on a fill below 0.182 relative luminance and near-black above it, like `--ui-on-primary`, so it follows the fill when more contrast lightens it.",
      promise: {
        against: ["--ui-warning-fill"],
        ratio: 4.5,
      },
    },
    "--ui-warning-text": {
      description:
        "Warning as a text color, for warning text outside a `.ui-warning` scope. `--ui-warning` with its lightness limited so it reads as text on every surface.",
      promise: {
        against: SURFACES,
        ratio: 4.5,
      },
    },
    "--ui-critical-fill": {
      description:
        "Critical as a fill under `--ui-on-fill` text: `--ui-critical` with its lightness capped at `--ui-intent-fill-max-lightness` so the text reads on it, and darker with more contrast until the text reaches 7:1. Critical `Button`s and `ControlGroup` dividers, and the critical `Badge`. A theme that pins its critical fill sets it here.",
    },
    "--ui-info-fill": {
      description:
        "Info as a fill under `--ui-on-fill` text: `--ui-info` with its lightness capped at `--ui-intent-fill-max-lightness` so the text reads on it, and darker with more contrast until the text reaches 7:1. The info `Badge`. A theme that pins its info fill sets it here.",
    },
    "--ui-neutral-fill": {
      description:
        "Neutral as a fill under `--ui-on-fill` text: `--ui-neutral` with its lightness capped at `--ui-intent-fill-max-lightness` so the text reads on it, and darker with more contrast until the text reaches 7:1. The neutral `Badge`. A theme that pins its neutral fill sets it here.",
    },
    "--ui-success-fill": {
      description:
        "Success as a fill under `--ui-on-fill` text: `--ui-success` with its lightness capped at `--ui-intent-fill-max-lightness` so the text reads on it, and darker with more contrast until the text reaches 7:1. The success `Badge`. A theme that pins its success fill sets it here.",
    },
    "--ui-warning-fill": {
      description:
        "Warning as a fill under `--ui-on-warning` text: `--ui-warning`, lightened to at least `0.7` with more contrast so the text reaches 7:1, while the `Meter` warning bar and the `Rating` stars keep `--ui-warning` as it is. The warning `Badge`. A theme that pins its warning fill sets it here.",
    },
  },
} satisfies TokenSection
