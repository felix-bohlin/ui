import { specTokens } from "../tokens/catalog"
import { paletteSteps } from "./palette-steps"
import type { TokenTier } from "../tokens/spec"

const primitives = [
  "--ui-border-strength-dark",
  "--ui-border-strength-light",
  "--ui-code-bg-alpha-dark",
  "--ui-code-bg-alpha-light",
  "--ui-contrast",
  "--ui-control-accent-max-chroma-dark",
  "--ui-control-accent-min-lightness-dark",
  "--ui-field-border-strength",
  "--ui-motion",
  "--ui-shadow-color",
  "--ui-state-active-alpha-accent",
  "--ui-state-active-alpha-dark",
  "--ui-state-active-alpha-light",
  "--ui-state-hover-alpha-accent",
  "--ui-state-hover-alpha-dark",
  "--ui-state-hover-alpha-light",
  "--ui-state-selected-alpha-accent",
  "--ui-text-disabled-strength",
  "--ui-text-strength-dark",
  "--ui-text-strength-light",
]

const scales = ["--ui-icon-size-x-small"]

const componentTokens = [
  "--ui-choice-bg-color",
  "--ui-choice-border-color",
  "--ui-choice-border-width",
  "--ui-choice-card-padding",
  "--ui-choice-card-radius",
  "--ui-choice-card-selected-bg-color",
  "--ui-choice-card-selected-text-color",
  "--ui-choice-card-shadow",
  "--ui-choice-checked",
  "--ui-choice-checked-border-color",
  "--ui-choice-gap",
  "--ui-choice-label-font-weight",
  "--ui-choice-label-offset",
  "--ui-choice-on-accent",
  "--ui-choice-ripple-bg-color",
  "--ui-choice-size",
  "--ui-choice-size-large",
  "--ui-choice-size-small",
  "--ui-choice-size-x-small",
  "--ui-radio-checked-bg-color",
  "--ui-radio-dot-bg-color",
  "--ui-radio-dot-size",
  "--ui-radio-size",
  "--ui-switch-thumb-bg-color",
  "--ui-switch-thumb-border-color",
  "--ui-switch-thumb-checked-bg-color",
  "--ui-switch-thumb-checked-size",
  "--ui-switch-thumb-inset",
  "--ui-switch-thumb-size",
  "--ui-switch-thumb-size-large",
  "--ui-switch-thumb-size-small",
  "--ui-switch-thumb-size-x-small",
  "--ui-switch-track-bg-color",
  "--ui-switch-track-block-size",
  "--ui-switch-track-block-size-large",
  "--ui-switch-track-block-size-small",
  "--ui-switch-track-block-size-x-small",
  "--ui-switch-track-border-color",
  "--ui-switch-track-inline-size",
  "--ui-switch-track-inline-size-large",
  "--ui-switch-track-inline-size-small",
  "--ui-switch-track-inline-size-x-small",
]

export const themeTokenTiers: Record<string, TokenTier> = Object.fromEntries(
  [
    ...primitives.map((name) => [name, "primitive"]),
    ...scales.map((name) => [name, "scale"]),
    ...paletteSteps().map(({ name }) => [name, "scale"]),
    ...componentTokens.map((name) => [name, "component"]),
    ...specTokens()
      .filter((token) => token.tier !== "global")
      .map((token) => [token.name, token.tier]),
  ].toSorted(([a], [b]) => (a < b ? -1 : 1)),
)
