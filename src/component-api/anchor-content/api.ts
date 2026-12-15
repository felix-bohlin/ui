import type { ComponentApi } from "../types"

export default {
  component: "AnchorContent",
  options: [
    {
      default: '"div"',
      description:
        'The element to render. Use `"span"` in an `Anchor` that is a `"span"`, with inline content only: a block such as a `Card` ends the paragraph around it.',
      htmlDescription:
        "The class works on any element: use a `span` in an anchor that is a `span`, with inline content only: a block such as a card ends the paragraph around it.",
      prop: "as",
    },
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
