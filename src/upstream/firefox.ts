import type { UpstreamBug } from "./types"

const seenIn = "Playwright's Firefox 155.0 (Playwright 1.63.0)"

export const firefox = [
  {
    actual:
      "A second line follows: `navigate: downloadRequest null`. The page stays where it is.",
    context:
      "Its Drawer component closes when the page navigates, but stays open when a link starts a download. It tells the two apart with the `downloadRequest` of the `navigate` event. In Firefox, a download link also fires a second `navigate` event without `downloadRequest`, so the drawer closes on a download too.",
    docs: [
      {
        note: "A link that starts a download closes the drawer too.",
        section: "drawer#navigation",
      },
    ],
    expected:
      'The console shows one line: `navigate: downloadRequest "export.csv"`.',
    id: "firefox-download-navigate",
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
      "Click **Export**.",
      "If Firefox asks about the download, cancel it.",
      "Read the console.",
    ],
    summary:
      'Clicking `<a download="export.csv" href="data:text/csv,a%2Cb">` fires a `navigate` event with `downloadRequest` set to `"export.csv"`, as the HTML spec says. Then Firefox fires a second `navigate` event with `downloadRequest` set to `null`. The page doesn\'t navigate. Chromium and WebKit fire only the first event. A script that closes a menu or a drawer on a `navigate` event without `downloadRequest` then closes it on a download.',
    title:
      "A download link fires a second navigate event with downloadRequest null",
    tracker: { component: "DOM: Navigation", kind: "bugzilla" },
    tracks: { engineBug: "FIREFOX_DOWNLOAD_NAVIGATE" },
    workaround:
      "None: a download link in a Drawer still closes it in Firefox. `tests/e2e/elements.spec.ts` marks the download case as an expected failure there.",
  },
  {
    actual:
      "The popover opens far to the side of the button. The console shows a right edge of hundreds of pixels, such as `right edge: -449px`.",
    context:
      "Its Menu, Tooltip and Anchor components place popovers with the `self-` keywords of `position-area`. In Firefox, a right-to-left menu in a left-to-right page opens far from its button, and its submenu goes off screen.",
    docs: [
      {
        note: "In a right-to-left part of a left-to-right page, the menu opens toward the wrong side, far from its button.",
        section: "menu#placement",
      },
      {
        note: "In a right-to-left part of a left-to-right page, the tooltip sits toward the wrong side.",
        section: "tooltip#position",
      },
    ],
    expected:
      "The popover opens right below the button. Its right edge lines up with the button's right edge. The console reads `below: 0px, right edge: 0px`.",
    id: "firefox-self-rtl",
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
    steps: [
      "Open the test case.",
      "Click **Open**.",
      "Read the line in the console.",
    ],
    summary:
      "A popover sits in a `dir=\"rtl\"` block of a left-to-right page. Its invoker button anchors it, and it has `position-area: self-block-end span-self-inline-end`. The `self-` keywords follow the popover's own direction, which is right-to-left. So the popover should open right below the button, with its right edge at the button's right edge. Chromium and WebKit place it there. Firefox puts it far to the side. WPT's `position-area-ambiguous-self.html` covers the `self-` keywords under `direction: rtl`.",
    title:
      "position-area self- keywords put a dir=rtl popover on the wrong side in a dir=ltr page",
    tracker: { component: "Layout: Positioned", kind: "bugzilla" },
    tracks: { engineBug: "FIREFOX_SELF_RTL" },
    workaround:
      "None in the component CSS. The overlay scenarios it breaks carry `failingIn` in `tests/e2e/stress-overlays.ts`, and the example at `/dev/todo/example/firefox-rtl-menu/` shows it in a Menu.",
  },
  {
    actual:
      "The console reads `below: 0px` and 0 animations. But the computed opacity is a value from the middle of the fade, such as `computed opacity: 0.218`, and it stays there. With `padding-block-start: 200px` on `.center`, no fallback applies, and the opacity reads `1`.",
    context:
      "Its Tooltip fades in when the pointer is over its button, and moves below the button when there is no room above. In Firefox, a script that reads the tooltip's opacity after that gets a value from the middle of the fade (between 0.09 and 0.99). Contrast checks and tests that wait for the tooltip to show then fail in Firefox only.",
    expected:
      "The console reads `below: 0px, computed opacity: 1, animations: 0`. The fallback moved the popover under the button, and the computed opacity matches the opacity it paints.",
    id: "firefox-stale-fallback-opacity",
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
      "Move the pointer onto **Open**.",
      "Keep it there for a second. The script opens the popover 50 ms after the pointer enters the button, so the hover rule starts the fade first.",
      "Read the line in the console.",
    ],
    summary:
      'A `popover="hint"` has an opacity transition. A `:hover` rule on its wrapper starts the fade-in (`display: block; opacity: 1`, with `@starting-style`). Then `showPopover()` opens it. It doesn\'t fit above its anchor, so `position-try-fallbacks: flip-block` moves it below. After the transition ends, `getComputedStyle()` still returns an opacity from the middle of the fade. The popover paints fully opaque, and `getAnimations()` is empty. Each part alone reads `1`: the hover fade, the opening and the fallback. Chromium and WebKit read `1`.',
    title:
      "getComputedStyle returns a stale opacity after a position-try fallback moves a fading popover",
    tracker: {
      component: "CSS Transitions and Animations",
      kind: "bugzilla",
    },
    tracks: { engineBug: "FIREFOX_STALE_FALLBACK_OPACITY" },
    workaround:
      "None. The tooltip scenarios it breaks carry `failingIn` in `tests/e2e/stress-overlays.ts`, and the example at `/dev/todo/example/firefox-tooltip-fade/` shows it.",
  },
  {
    actual:
      "The console reads `overlay top minus header top: 1000px`. The overlay sits below the header by the page scroll.",
    context:
      "The library's docs site uses `anchor()` to place the backdrop and panel of its sticky header. In Firefox, on a scrolled page, they slide away from the header.",
    expected:
      "The console reads `overlay top minus header top: 0px`. The overlay stays on the stuck header, as it does without the `scrollTo` line.",
    id: "firefox-sticky-anchor-scroll",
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
      "Open the test case. Its script scrolls the page down 1000px, waits a frame, then changes the overlay's `inset-inline` so it is laid out again.",
      "Read the line in the console.",
    ],
    summary:
      "A `position: fixed` element uses `anchor()` for its `top` and `bottom`. The anchor is inside a `position: sticky` header at the top of the page. Scroll the page, then make Firefox lay out the fixed element again (here by changing its `inset-inline`). Firefox now places it lower than the anchor, by the page's scroll offset. It should stay on the header, which is stuck at the top of the viewport. Before the new layout, it stays on the header. At the top of the page, the same steps keep it on the header. Chromium and WebKit keep it there on the scrolled page too.",
    title:
      "A position: fixed element anchored inside a sticky header moves down by the scroll offset when laid out again",
    tracker: { component: "Layout: Positioned", kind: "bugzilla" },
    tracks: { engineBug: "FIREFOX_STICKY_ANCHOR_SCROLL" },
    workaround:
      "None. The docs header test in `tests/e2e/docs.spec.ts` that hits it is marked as an expected failure in Firefox.",
  },
] satisfies UpstreamBug[]
