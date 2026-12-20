import type { UpstreamBug } from "./types"

const steps = [
  "Run `npm install lightningcss@1.33.0`.",
  "Save the test case as `repro.mjs`.",
  "Run `node repro.mjs`.",
]

export const lightningcss = [
  {
    actual:
      'The output is `.a{animation:linear both fill scroll(root)}`. Chromium 158, Firefox 155 and WebKit 26.6 all reject this declaration: `CSS.supports("animation", "linear both fill scroll(root)")` is false. So the animation is lost.',
    context:
      "Its Range component fills its track with a scroll-driven animation. Astro builds its docs site and minifies the CSS with Lightning CSS. A scroll-driven animation written with the `animation` shorthand and an `animation-timeline` longhand then stops working. For now the components write only `animation-*` longhands.",
    expected:
      "The output keeps the timeline as a longhand after the shorthand: `.a{animation:linear both fill;animation-timeline:scroll(root)}`.",
    fix: "When minifying, keep `animation-timeline` out of the `animation` shorthand. It is a reset-only sub-property of `animation`: the shorthand takes no timeline value.",
    id: "lightningcss-animation-timeline",
    issues: [],
    project: "Lightning CSS",
    search: [
      "animation-timeline shorthand",
      "animation-timeline minify",
      "scroll-driven animation shorthand",
    ],
    seenIn: "lightningcss 1.33.0, the latest release, through vite 8.4.0",
    status: "to file",
    steps,
    summary:
      "When minifying, Lightning CSS folds `animation-timeline` into the `animation` shorthand. The input is `.a { animation: fill linear both; animation-timeline: scroll(root) }`. The shorthand takes no timeline, so the result is an invalid declaration, and browsers drop it.",
    title:
      "Minifying moves animation-timeline into the animation shorthand, and browsers drop the result",
    tracker: { kind: "github", repo: "parcel-bundler/lightningcss" },
    tracks: {
      test: "Lightning CSS folds animation-timeline into the animation shorthand when Astro minifies",
    },
    workaround:
      "The components write `animation-*` longhands, and `scripts/check-dist.mjs` fails on a built `animation` shorthand with a timeline.",
  },
  {
    actual:
      'The script prints `rejected: Unexpected token Function("anchored")`.',
    context:
      "Its Menu component flips a submenu to the other side when there is no room, and the submenus of that submenu should follow. An anchored container query does this, and every engine parses one, but Lightning CSS rejects it. For now the menu places those submenus with a formula instead.",
    expected:
      "Lightning CSS parses the rule and keeps it. Chromium 158, Firefox 155 and WebKit 26.6 all parse it.",
    fix: "Parse `anchored()` in a `@container` condition, from CSS Anchor Positioning Level 2. Or keep an unknown container condition as it is.",
    id: "lightningcss-anchored-container-query",
    issues: [],
    project: "Lightning CSS",
    search: [
      "anchored container query",
      "@container anchored",
      "fallback flip",
    ],
    seenIn: "lightningcss 1.33.0, the latest release, through vite 8.4.0",
    status: "to file",
    steps,
    summary:
      "Lightning CSS throws a parse error on `@container anchored(fallback: flip-inline) { ... }`. An anchored container query lets a positioned element style itself by the `position-try` fallback it uses.",
    title:
      "@container anchored(fallback: ...) fails with an unexpected token error",
    tracker: { kind: "github", repo: "parcel-bundler/lightningcss" },
    tracks: { test: "Lightning CSS rejects an anchored() container query" },
    workaround:
      "`packages/opui/css/components/menu.css` computes the inset of a submenu of a submenu with a formula instead of an anchored container query.",
  },
] satisfies UpstreamBug[]
