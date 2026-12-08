import type { ComponentApi } from "../types"

export default {
  component: "TabBar",
  keyboard: [
    {
      description: "Moves focus to each link in turn.",
      keys: ["Tab"],
    },
    {
      description: "Follows the focused link.",
      keys: ["Enter"],
    },
  ],
  notes: {
    default:
      'Name the bar with `aria-label`, and mark the link of the current page with `aria-current="page"`.',
  },
  options: [],
  parts: [
    {
      code: "& > .ui-button",
      component: "Button",
      description:
        "A button link with an icon over its label. The current page's link takes the selected colors.",
      selector: ".ui-tab-bar > .ui-button",
    },
  ],
  root: {
    description:
      "A `nav` that floats over the content, on the overlay surface, with the overlay shadow and backdrop filter.",
    selector: "nav.ui-tab-bar",
  },
  slots: [
    {
      description: "The button links.",
      name: "default",
    },
  ],
  source: "TabBar",
} satisfies ComponentApi
