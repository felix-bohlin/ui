import type { TokenSection } from "../spec.ts"

export default {
  key: "control-group",
  tier: "component",
  title: "Control group",
  tokens: [
    {
      axis: "inline",
      description: {
        note: "Read only with `--ui-control-group-gap`, like Material's 48dp connected buttons. A button with only an icon is never narrower than its height.",
        what: "Least width of each button in a `ControlGroup`",
      },
      fallback: "0px",
      kind: "optional",
      part: "button",
      property: "size",
    },
    {
      description: {
        note: "Each button keeps its own border and the group draws no line between them, like Material's connected button group. A vertical group and a group with a field stay joined.",
        unset:
          "the controls overlap by a border width, so their borders draw one line",
        what: "Space between the buttons of a horizontal `ControlGroup`",
      },
      example: "2px",
      kind: "opt-in",
      property: "gap",
      unscaled:
        "a hairline between two controls, like a border width, which stays the same at every density",
    },
    {
      description: {
        note: "Read only with `--ui-control-group-gap`. A button's own corners cap it.",
        what: "Corner radius where a pressed button of a `ControlGroup` meets the next",
      },
      extends: "--ui-control-group-inner-radius",
      kind: "optional",
      part: "inner",
      property: "radius",
      state: "active",
    },
    {
      description: {
        note: "Read only with `--ui-control-group-gap`. A button's own corners cap it.",
        what: "Corner radius where two buttons of a `ControlGroup` meet",
      },
      fallback: "0px",
      kind: "optional",
      part: "inner",
      property: "radius",
    },
  ],
} satisfies TokenSection
