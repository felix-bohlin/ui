import type { UpstreamBug } from "./types"

const steps = [
  "Run `npm install lightningcss@1.33.0`.",
  "Save the test case as `repro.mjs` and run `node repro.mjs`.",
]

export const lightningcss = [
  {
    actual:
      '`.a{animation:linear both fill scroll(root)}`. Chromium 158, Firefox 155 and WebKit 26.6 all reject that declaration (`CSS.supports("animation", "linear both fill scroll(root)")` is false), so the animation is lost.',
    expected:
      "The timeline stays a longhand after the shorthand, as in `.a{animation:linear both fill;animation-timeline:scroll(root)}`.",
    fix: "Leave `animation-timeline` out of the shorthand when minifying: it is a reset-only sub-property of `animation`, which takes no timeline value.",
    id: "lightningcss-animation-timeline",
    impact:
      "Astro minifies CSS with Lightning CSS, so every scroll-driven animation written with the `animation` shorthand and an `animation-timeline` longhand stops working in the built site.",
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
      "Minifying `.a { animation: fill linear both; animation-timeline: scroll(root) }` folds the timeline into the `animation` shorthand. The shorthand takes no timeline, so the result is an invalid declaration that browsers drop.",
    title:
      "Minifying folds animation-timeline into the animation shorthand, which makes the declaration invalid",
    tracker: { kind: "github", repo: "parcel-bundler/lightningcss" },
    tracks: {
      test: "Lightning CSS folds animation-timeline into the animation shorthand when Astro minifies",
    },
    workaround:
      "The components write `animation-*` longhands, and `scripts/check-dist.mjs` fails on a built `animation` shorthand with a timeline.",
  },
  {
    actual: '`rejected: Unexpected token Function("anchored")`.',
    expected:
      "The rule is parsed and kept, as Chromium 158, Firefox 155 and WebKit 26.6 parse it.",
    fix: "Parse `anchored()` in a `@container` condition, from CSS Anchor Positioning Level 2, or keep an unknown container condition as it is.",
    id: "lightningcss-anchored-container-query",
    impact:
      "A stylesheet that uses an anchored container query, which every engine parses, can't go through Lightning CSS.",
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
      "`@container anchored(fallback: flip-inline) { ... }` throws a parse error. Anchored container queries let a positioned element style itself by the `position-try` fallback in use.",
    title:
      "@container anchored(fallback: ...) is rejected as an unexpected token",
    tracker: { kind: "github", repo: "parcel-bundler/lightningcss" },
    tracks: { test: "Lightning CSS rejects an anchored() container query" },
    workaround:
      "`packages/opui/css/components/menu.css` computes the inset of a submenu of a submenu with a formula instead of an anchored container query.",
  },
] satisfies UpstreamBug[]
