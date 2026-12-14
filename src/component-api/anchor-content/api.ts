import type { ComponentApi } from "../types"

export default {
  component: "AnchorContent",
  options: [
    {
      description:
        "The id the trigger's `interestfor` points to. Required with `popover`.",
      prop: "id",
    },
    {
      description:
        "Shows the content on hover and focus of a trigger with `interestfor`. Without it, the content always shows.",
      group: "Behavior",
      prop: "popover",
      values: { hint: '[popover="hint"]' },
    },
  ],
  page: "anchor",
  parts: [],
  root: {
    description: "The floating content.",
    selector: ".ui-floating",
  },
  slots: [
    {
      description: "The floating content, such as a card.",
      name: "default",
    },
  ],
  source: "Anchor",
} satisfies ComponentApi
