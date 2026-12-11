import type { TokenSection } from "../spec.ts"

export default {
  key: "control-group",
  tier: "component",
  title: "Control group",
  tokens: [
    {
      description: {
        note: "Each control keeps its own border and the group draws no line between them, like Material's connected button group.",
        unset:
          "the controls overlap by a border width, so their borders draw one line",
        what: "Space between the controls of a `ControlGroup`",
      },
      example: "2px",
      kind: "opt-in",
      property: "gap",
      unscaled:
        "a hairline between two controls, like a border width, which stays the same at every density",
    },
    {
      description: {
        note: "A control's own corners cap it, so a button beside a field never rounds more than the field.",
        what: "Corner radius where two controls of a `ControlGroup` meet",
      },
      fallback: "0px",
      kind: "optional",
      part: "inner",
      property: "radius",
    },
  ],
} satisfies TokenSection
