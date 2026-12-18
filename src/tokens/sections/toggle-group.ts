import type { TokenSection } from "../spec.ts"

export default {
  key: "toggle-group",
  tier: "component",
  title: "Toggle group",
  tokens: [
    {
      axis: "inline",
      description: {
        note: "Read only with `--ui-toggle-group-gap`, like Material's 48dp connected buttons. A button is never narrower than its height.",
        what: "Least width of each button in a `ToggleGroup`",
      },
      fallback: "0px",
      kind: "optional",
      part: "button",
      property: "size",
    },
    {
      description: {
        note: "Each button keeps its own border and corners and the group draws no outline or line between them, like Material's connected button group. A vertical group stays joined.",
        unset:
          "the buttons share one outline with a line between them, and the group's background shows under them",
        what: "Space between the buttons of a horizontal `ToggleGroup`",
      },
      example: "2px",
      kind: "opt-in",
      property: "gap",
      unscaled:
        "a hairline between two buttons, like a border width, which stays the same at every density",
    },
    {
      description: {
        note: "Read only with `--ui-toggle-group-gap`. The group's corners cap it, and it beats the selected radius, as in Material.",
        what: "Corner radius where a pressed button of a `ToggleGroup` meets the next",
      },
      extends: "--ui-toggle-group-inner-radius",
      kind: "optional",
      part: "inner",
      property: "radius",
      state: "active",
    },
    {
      description: {
        note: "Read only with `--ui-toggle-group-gap`. The group's corners cap it.",
        what: "Corner radius where two buttons of a `ToggleGroup` meet",
      },
      fallback: "0px",
      kind: "optional",
      part: "inner",
      property: "radius",
    },
    {
      description: {
        note: "Read only with `--ui-toggle-group-gap`. The group's corners cap it, so a large value rounds a selected button fully, as Material does.",
        what: "Corner radius where a selected button of a `ToggleGroup` meets the next",
      },
      extends: "--ui-toggle-group-inner-radius",
      kind: "optional",
      part: "inner",
      property: "radius",
      state: "selected",
    },
  ],
} satisfies TokenSection
