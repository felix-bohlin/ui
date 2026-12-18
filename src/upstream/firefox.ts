import type { UpstreamBug } from "./types"

const seenIn = "Playwright's Firefox 155.0 (Playwright 1.63.0)"

export const firefox = [
  {
    actual:
      "A second line follows, `navigate: downloadRequest null`, though the page stays where it is.",
    expected: 'One line: `navigate: downloadRequest "export.csv"`.',
    id: "firefox-download-navigate",
    impact:
      "opui's Drawer closes on a navigation and stays open on a download, which it tells apart by `downloadRequest`. In Firefox the second event closes it on a download too.",
    issues: [],
    project: "Firefox",
    search: [
      "navigate event download",
      "downloadRequest null",
      "navigation API download link",
    ],
    seenIn,
    status: "to file",
    steps: [
      "Open the test case.",
      "Click Export, and cancel the download if Firefox asks.",
      "Read the console.",
    ],
    summary:
      'Clicking `<a download="export.csv" href="data:text/csv,a%2Cb">` fires a `navigate` event whose `downloadRequest` is `"export.csv"`, as the HTML spec says, then a second `navigate` event whose `downloadRequest` is `null`, though the page doesn\'t navigate. Chromium and WebKit fire only the first. A script that reads a `navigate` event without `downloadRequest` as a navigation, to close a menu or a drawer, acts on a download.',
    title:
      "A link with download fires a second navigate event, without downloadRequest, though the page doesn't navigate",
    tracker: { component: "DOM: Navigation", kind: "bugzilla" },
    tracks: { engineBug: "FIREFOX_DOWNLOAD_NAVIGATE" },
    workaround:
      "None: a download link in a Drawer still closes it in Firefox. `tests/e2e/elements.spec.ts` marks the download case as an expected failure there.",
  },
  {
    actual:
      "The popover lands to the side of the button: the console's right edge reads hundreds of pixels (-449px).",
    expected:
      "The popover opens right below the button, with its right edge at the button's right edge: the console reads 0px and 0px.",
    id: "firefox-self-rtl",
    impact:
      "opui's Menu, Tooltip and Anchor use these keywords, so in Firefox a right-to-left menu in a left-to-right page opens far from its button and its submenu leaves the viewport.",
    issues: [
      {
        href: "https://bugzilla.mozilla.org/show_bug.cgi?id=2050613",
        note: "related, not about direction: a `position-area` center-branch mix-up",
      },
      {
        href: "https://bugzilla.mozilla.org/show_bug.cgi?id=2063785",
        note: "related, not about direction: inline-split anchors",
      },
    ],
    project: "Firefox",
    search: [
      "position-area self rtl",
      "span-self-inline-end",
      "self-inline direction",
    ],
    seenIn,
    status: "to file",
    steps: ["Open the test case.", "Click Open.", "Read the console line."],
    summary:
      "A popover with `position-area: self-block-end span-self-inline-end` sits in a `dir=\"rtl\"` block of a left-to-right page and is anchored to its invoker button. The `self-` keywords follow the positioned element's own direction, so the right-to-left popover should open right below the button with its right edge at the button's right edge. Chromium and WebKit place it there. Firefox puts it far to the side. WPT's `position-area-ambiguous-self.html` covers the `self-` keywords under `direction: rtl`.",
    title:
      "position-area self- keywords resolve toward the wrong inline side in a dir=rtl element inside a dir=ltr page",
    tracker: { component: "Layout: Positioned", kind: "bugzilla" },
    tracks: { engineBug: "FIREFOX_SELF_RTL" },
    workaround:
      "None in the component CSS. The overlay scenarios it breaks carry `failingIn` in `tests/e2e/stress-overlays.ts`, and the example at `/dev/todo/example/firefox-rtl-menu/` shows it in a Menu.",
  },
  {
    actual:
      '`below: 0px` and no animations, but the computed opacity is a value between 0 and 1 from partway through the fade (0.218 in one run), and it stays there. With `padding-block-start: 200px` on `.center`, so no fallback applies, it reads `"1"`.',
    expected:
      'The console reads `below: 0px` (the fallback moved the popover under the button), a computed opacity of `"1"`, the opacity it paints, and 0 animations.',
    id: "firefox-stale-fallback-opacity",
    impact:
      "Scripts that read the opacity get it wrong: the axe contrast checks and the opacity waits on five tooltips of opui's overlays stress page fail in Firefox only, with readings between 0.09 and 0.99.",
    issues: [],
    project: "Firefox",
    search: [
      "getComputedStyle opacity transition popover",
      "position-try-fallbacks transition",
      "stale computed style position-try",
    ],
    seenIn,
    status: "to file",
    steps: [
      "Open the test case.",
      "Move the pointer onto Open and keep it there for a second. The script opens the popover 50 ms after the pointer enters the button, so the hover rule starts the fade first.",
      "Read the console line.",
    ],
    summary:
      'A `popover="hint"` with an opacity transition starts fading in from a `:hover` rule on its wrapper (`display: block; opacity: 1`, with `@starting-style`), then opens with `showPopover()`, and `position-try-fallbacks: flip-block` moves it below its anchor because it doesn\'t fit above. After the transition ends, `getComputedStyle()` keeps returning an opacity from partway through the fade, while the popover paints fully opaque and `getAnimations()` is empty. Each part alone reads `1`: the hover fade, the opening and the fallback. Chromium and WebKit read `1`.',
    title:
      "getComputedStyle keeps a mid-transition opacity on a popover that a position-try fallback moved after a :hover rule started the transition",
    tracker: {
      component: "CSS Transitions and Animations",
      kind: "bugzilla",
    },
    tracks: { engineBug: "FIREFOX_STALE_FALLBACK_OPACITY" },
    workaround:
      "None. The tooltip scenarios it breaks carry `failingIn` in `tests/e2e/stress-overlays.ts`, and the example at `/dev/todo/example/firefox-tooltip-fade/` shows it.",
  },
  {
    actual: "The overlay sits below the header by the page scroll: 1000px.",
    expected:
      "0px: the overlay stays on the stuck header, as it does with the `scrollTo` line removed.",
    id: "firefox-sticky-anchor-scroll",
    impact:
      "The opui docs site places the backdrop and panel of its sticky header this way (`src/components/Header.astro`), so in Firefox they slide away from the header on a scrolled page.",
    issues: [],
    project: "Firefox",
    search: [
      "anchor sticky scroll",
      "anchor() position sticky fixed",
      "anchor positioning scroll offset sticky",
    ],
    seenIn,
    status: "to file",
    steps: [
      "Open the test case. The script scrolls the page down 1000px, waits a frame and changes the overlay's `inset-inline`, which lays it out again.",
      "Read the console line.",
    ],
    summary:
      "A `position: fixed` element's `top` and `bottom` use `anchor()` on an element inside a `position: sticky` header at the top of the page. On a scrolled page, once Firefox lays the fixed element out again (here after a change to its `inset-inline`), it places it lower than the anchor by the page's scroll offset, instead of on the header that is stuck at the top of the viewport. Before that layout it stays on the header. At the top of the page the same steps keep it on the header, and Chromium and WebKit keep it there on the scrolled page too.",
    title:
      "A position: fixed element positioned with anchor() moves down by the page scroll when its anchor is inside a sticky header and it is laid out again",
    tracker: { component: "Layout: Positioned", kind: "bugzilla" },
    tracks: { engineBug: "FIREFOX_STICKY_ANCHOR_SCROLL" },
    workaround:
      "None. The docs header test in `tests/e2e/docs.spec.ts` that hits it is marked as an expected failure in Firefox.",
  },
] satisfies UpstreamBug[]
