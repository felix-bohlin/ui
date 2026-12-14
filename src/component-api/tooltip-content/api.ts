import type { ComponentApi } from "../types"

export default {
  component: "TooltipContent",
  css: ["anchor", "tooltip"],
  options: [
    {
      description:
        'The id of the tooltip. Add `interestfor` with the same id to the trigger, and on a toggletip `commandfor` and `command="toggle-popover"` too. Required.',
      prop: "id",
    },
    {
      default: '"tooltip"',
      description:
        "The `role` of the tooltip. A passed role replaces `tooltip`.",
      inherited: true,
      prop: "role",
      type: "string",
    },
  ],
  page: "tooltip",
  parts: [],
  root: {
    description: 'The tooltip, a `popover="hint"` with `role="tooltip"`.',
    selector: ".ui-floating",
  },
  slots: [
    {
      description: "The tooltip text, or richer content.",
      name: "default",
    },
  ],
  source: "Tooltip",
} satisfies ComponentApi
