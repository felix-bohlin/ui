import type { TokenSection } from "../spec.ts"

export default {
  key: "button",
  readBy: {
    copy: "the label that shows over the copy button is drawn as a button, so it takes the button's accent, edge, font weight, inline padding, radius and shadow",
    "tab-bar":
      "a tab bar holds buttons, so its corners follow the button's radius plus its padding and border, concentric with them",
    "toggle-button":
      "a toggle button is drawn as a button, so it follows the button's radius and `--ui-button-hover`",
    "toggle-group":
      "the toggle buttons of a group are drawn as buttons, so the group's corners follow the button's radius",
    toolbar:
      "a toolbar holds buttons, so its corners follow the button's radius plus its padding and border, concentric with them",
  },
  tier: "component",
  title: "Button",
  tokens: [
    {
      description: {
        what: "Color of `Button` and `ControlGroup` without `.ui-primary` or `.ui-critical`: the fill of filled buttons, the text and border of outlined and text buttons",
      },
      fallback: "var(--ui-control-accent, var(--ui-palette-strong))",
      kind: "optional",
      property: "accent",
    },
    {
      description: {
        what: "Text color on a filled `--ui-button-accent` button. Set it with `--ui-button-accent`",
      },
      fallback: "var(--ui-control-on-accent, var(--ui-palette-on-strong))",
      kind: "optional",
      property: "on-accent",
    },
    {
      description: {
        unset:
          "`--ui-button-accent`, so text, outlined and filled buttons share one color",
        what: "Fill of `Button` and `ControlGroup` with `.ui-filled` and no `.ui-primary` or `.ui-critical`, of hovered outlined ones unless `--ui-button-hover` is `layer`, and of hovered tonal ones when it is unset",
      },
      extends: "--ui-button-accent",
      kind: "optional",
      property: "accent",
      read: "var(--_accent)",
      variant: "filled",
    },
    {
      description: {
        what: "Text color on a `--ui-button-accent-filled` fill. Set it with `--ui-button-accent-filled`",
      },
      extends: "--ui-button-on-accent",
      kind: "optional",
      property: "on-accent",
      read: "var(--_on-accent)",
      variant: "filled",
    },
    {
      description: {
        what: "Shadow of `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal` while pressed",
      },
      extends: "--ui-button-shadow",
      kind: "optional",
      property: "shadow",
      read: "var(--_rest-shadow)",
      state: "active",
    },
    {
      description: {
        unset: "`none`, so a pressed button goes back to its place",
        what: "Moves `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal` while pressed, as a `translate` value. Set it to `--ui-button-hover-translate` with `--ui-button-active-shadow: none` to keep a pressed button in its shadow",
      },
      fallback: "none",
      kind: "optional",
      property: "translate",
      state: "active",
    },
    {
      description: {
        effect: "they take `--ui-button-shadow`",
        what: "How filled, outlined and tonal `Button`s and the `Copy` confirmation draw their shadow. `shade` turns it into a bottom edge `--ui-border-width-large` tall in each one's own fill, mixed in OKLCH with 40% black, like GOV.UK's buttons; it stands in for `--ui-button-shadow`, and for the hover and press shadows unless `--ui-button-hover-shadow` or `--ui-button-active-shadow` is set",
      },
      fallback: "none",
      kind: "switch",
      options: ["none", "shade"],
      property: "edge",
    },
    {
      description: {
        effect: "the focus ring shows",
        what: 'How a focused `Button` and `ControlGroup` button show focus. `highlight` fills the button with `--ui-focus-highlight` and `--ui-on-focus-highlight` text instead of the ring, like GOV.UK. The outline stays, transparent, so forced colors still draw the ring, and a button with `aria-disabled="true"` keeps the ring',
      },
      fallback: "ring",
      kind: "switch",
      options: ["highlight", "ring"],
      property: "focus",
    },
    {
      description: { what: "Font weight of `Button`" },
      fallback: "var(--ui-font-weight-heading)",
      kind: "optional",
      property: "font-weight",
    },
    {
      description: {
        effect:
          "filled buttons shade their fill and outlined and tonal buttons fill with the accent",
        what: "How `Button` and `ControlGroup` show hover and pressed states. `layer` draws a translucent state layer: the text color over filled and tonal buttons, the accent over outlined ones, which keep their text and border. Filled, tonal, primary and critical buttons use `--ui-state-hover-alpha-accent` and `--ui-state-active-alpha-accent`, and neutral outlined buttons the light and dark alphas. `shade-all` shades the fill of every button that has one, filled and tonal: filled buttons as when unset, tonal ones with `--ui-surface-tonal-hover`, darker in light mode and lighter in dark mode, and a step further when pressed. Outlined buttons fill with the accent, as when unset. `none` changes no fill, text or border on filled, outlined and tonal buttons and on `ToggleButton`, so `--ui-button-hover-translate` and `--ui-button-hover-shadow` carry the hover; text buttons, which don't move, keep their tint",
      },
      fallback: "shade",
      kind: "switch",
      options: ["layer", "none", "shade", "shade-all"],
      property: "hover",
    },
    {
      description: {
        what: "Shadow of `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal` on hover",
      },
      extends: "--ui-button-shadow",
      kind: "optional",
      property: "shadow",
      read: "var(--_rest-shadow)",
      state: "hover",
    },
    {
      description: {
        what: "Moves `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal` on hover, as a `translate` value. Pair it with `--ui-button-hover-shadow` to press buttons into their shadow",
      },
      fallback: "none",
      kind: "optional",
      property: "translate",
      state: "hover",
    },
    {
      axis: "inline",
      description: {
        note: "Small, x-small and large buttons keep that.",
        unset: "three quarters of its padding, `--ui-button-padding-inline`",
        what: "Horizontal padding of a default-size `Button` on the side of a leading or trailing icon",
      },
      fallback: "calc(var(--ui-button-padding-inline, 1.5ex) * 0.75)",
      kind: "optional",
      part: "icon",
      property: "padding",
      read: "calc(var(--_padding-inline) * 0.75)",
    },
    {
      description: {
        note: "Hover and press keep their own fills, and the current page mixes the selected tint into it, so it stands out from any fill.",
        what: "Background of an outlined `Button`, also in a `ControlGroup`",
      },
      fallback: "var(--ui-control-bg-color, transparent)",
      kind: "optional",
      property: "bg-color",
      variant: "outlined",
    },
    {
      description: {
        note: "More contrast keeps the accent text color.",
        what: "Border of an outlined `Button`, also in a `ControlGroup`, at rest, on hover and while pressed",
      },
      fallback:
        "var(--ui-control-border-color, var(--ui-button-accent, var(--ui-control-accent, var(--ui-palette-strong))))",
      kind: "optional",
      property: "border-color",
      read: "var(--ui-control-border-color, var(--_outlined-border-color))",
      variant: "outlined",
    },
    {
      axis: "inline",
      description: {
        what: "Horizontal padding of `Button` with `.ui-x-small`",
      },
      fallback: "1ex",
      kind: "optional",
      property: "padding",
      step: "x-small",
    },
    {
      axis: "inline",
      description: { what: "Horizontal padding of `Button` with `.ui-small`" },
      fallback: "1.25ex",
      kind: "optional",
      property: "padding",
      step: "small",
    },
    {
      axis: "inline",
      description: { what: "Horizontal padding of `Button`" },
      fallback: "1.5ex",
      kind: "optional",
      property: "padding",
    },
    {
      axis: "inline",
      description: { what: "Horizontal padding of `Button` with `.ui-large`" },
      fallback: "2.5ex",
      kind: "optional",
      property: "padding",
      step: "large",
    },
    {
      description: {
        unset:
          "they follow `--ui-control-radius`, then `--ui-radius`, also where it's set on a part of the page",
        what: "Corner radius for `Button`, `ControlGroup`, `ToggleButton` and `ToggleGroup`",
      },
      extends: "--ui-control-radius",
      kind: "optional",
      property: "radius",
    },
    {
      description: {
        note: "Tonal and filled buttons keep their own current page.",
        unset:
          "the button's accent at `--ui-state-selected-alpha-accent`, mixed into an outlined button's own fill",
        what: 'Background of the current page (`aria-current="page"`) in a text or outlined `Button`, also in a `ControlGroup`',
      },
      fallback:
        "oklch(from var(--ui-button-accent, var(--ui-control-accent, var(--ui-palette-strong))) l c h / var(--ui-state-selected-alpha-accent))",
      kind: "optional",
      property: "bg-color",
      read: "var(--_selected-tint-bg-color)",
      state: "selected",
    },
    {
      description: {
        what: "Text color of the current page in a text or outlined `Button`, on `--ui-button-selected-bg-color`",
      },
      fallback: "var(--ui-text-strong)",
      kind: "optional",
      property: "text-color",
      state: "selected",
    },
    {
      description: {
        note: "Set it to give buttons alone a shadow, like a pressable edge, while toggle buttons, chips and fields keep `--ui-shadow-control`.",
        what: "Shadow of `Button` with `.ui-filled`, `.ui-outlined` or `.ui-tonal`, and of the `Copy` confirmation. Buttons in a `ControlGroup` have none",
      },
      fallback: "var(--ui-shadow-control)",
      kind: "optional",
      property: "shadow",
    },
    {
      axis: "inline",
      description: {
        what: "Horizontal padding of a `Button` without a variant (a text button) at the default size",
      },
      extends: "--ui-button-padding-inline",
      kind: "optional",
      part: "text",
      property: "padding",
    },
  ],
} satisfies TokenSection
