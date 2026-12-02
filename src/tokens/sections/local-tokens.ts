import type { TokenSection } from "../spec.ts"

export default {
  key: "local-tokens",
  note: "Read by components but set on an element, by a prop or a style, for that element and everything inside it. A theme doesn't set them, and each component has its own default.",
  tier: "local",
  title: "Local tokens",
  tokens: {
    "--ui-anchor-position-area": {
      description:
        "The `position-area` of the floating content of an `Anchor`, a popover `Menu` or a `Tooltip`. Set it on one instance, or on an element for everything inside it. When unset, each keeps its own: `self-start self-end` for `Anchor`, its `side` and `span` for `Menu` (`self-block-end span-self-inline-end`), `self-block-start` for `Tooltip` and `self-inline-start` for the `Copy` label.",
      example: "self-start self-end",
      kind: "local",
    },
  },
} satisfies TokenSection
