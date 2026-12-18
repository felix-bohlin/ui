import type { TokenSection } from "../spec.ts"

export default {
  key: "color-scheme",
  tier: "primitive",
  title: "Color scheme",
  tokens: {
    "--ui-color-scheme": {
      description:
        "The color scheme in force: `light`, or `dark` under `prefers-color-scheme: dark`. In print it is `light`, also under `.ui-dark`. `html` reads it as its `color-scheme`, `.ui-light` and `.ui-dark` set it on a part of the page, and `Typography` reads it in a style query. Set the classes, not the token.",
    },
  },
} satisfies TokenSection
