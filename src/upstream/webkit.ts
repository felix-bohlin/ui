import type { UpstreamBug } from "./types"

const seenIn = "Playwright's WebKit 26.6 (Playwright 1.63.0)"

const safariFocus =
  "In Safari on macOS a click doesn't focus a radio button: press Option+Tab to reach the group instead (or plain Tab with Safari Settings, Advanced, Press Tab to highlight each item on a webpage)."

export const webkit = [
  {
    actual:
      "From Option 4 on, `input at` reads 246px of 256px, the strip's end edge, and the last line reads `radio-8: ... label fully in view: false`. `focus()` on Option 6 reads 123px of 256px.",
    expected:
      "The arrow keys scroll each radio into view the way `focus()` and Tab do: from Option 4 on, `input at` reads about the middle of the strip, and the last line reads `radio-8: ... label fully in view: true`.",
    id: "webkit-arrow-focus-scroll",
    impact:
      "In opui's Tabs with overflow, the tab the arrow keys focus stays mostly hidden in Safari.",
    issues: [],
    project: "WebKit",
    search: [
      "radio arrow key scroll into view",
      "arrow key focus scroll nearest",
      "focus scroll clipped radio",
    ],
    seenIn,
    status: "to file",
    steps: [
      "Open the test case.",
      `Click Option 1. ${safariFocus}`,
      "Press Right Arrow seven times, to Option 8, and read the console lines.",
      'Reload, run `document.getElementById("radio-6").focus()` in the console and read the line it logs.',
    ],
    summary:
      "A row of radio buttons sits in a horizontally scrolling grid. Each input is visually hidden (`position: absolute`, `clip-path: inset(50%)`, 1ch wide) in the middle of its label, the usual markup for tabs and segmented controls built on native radios. When `focus()` or Tab moves focus to a radio out of view, WebKit scrolls the strip to center it, as Chromium and Firefox do. When the arrow keys move focus, WebKit scrolls only until the input touches the strip's end edge, so most of its label stays out of view. Chromium and Firefox center it for the arrow keys too.",
    title:
      "Moving focus between radio buttons with the arrow keys scrolls the new radio only to the edge of its scroll container, where focus() and Tab center it",
    tracker: { component: "Scrolling", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_ARROW_FOCUS_SCROLL" },
    workaround:
      "None. The overflow Tabs test in `tests/e2e/interaction.spec.ts` is marked as an expected failure in WebKit.",
  },
  {
    actual:
      "The console counts scroll events (8 in one run) while `scrollTop` goes back and forth by a pixel.",
    expected:
      "0 scroll events: nothing inside the scroller changes after the first adjustment.",
    id: "webkit-half-pixel-anchor",
    impact:
      "In opui's Theme builder, applying a theme moves the controls by 14.5px, and in WebKit they then shift by a pixel on every layout, so a pointer click that waits for a control to stop moving times out.",
    issues: [],
    project: "WebKit",
    search: [
      "scroll anchoring half pixel",
      "scroll anchoring oscillate",
      "overflow-anchor fractional",
    ],
    seenIn,
    status: "to file",
    steps: [
      "Open the test case. The script scrolls the scroller, shrinks the first item by 14.5px so scroll anchoring adjusts `scrollTop` by a fractional amount, then changes the text of a visually hidden element outside the scroller 30 times, one change a frame.",
      "Read the console line.",
    ],
    summary:
      "After scroll anchoring adjusts a scroll container by a fractional amount (an item above the anchor shrinks from 100px to 85.5px), every later layout moves the container back and forth by a pixel and fires a `scroll` event, even when the only change is the text of an element outside it. Chromium and Firefox fire no scroll events.",
    title:
      "A scroll container moves back and forth by a pixel on every layout after scroll anchoring adjusts it by half a pixel",
    tracker: { component: "Scrolling", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_HALF_PIXEL_ANCHOR" },
    workaround:
      "The Theme builder's undo test in `tests/e2e/theme-builder.spec.ts` activates the mood chips with Enter instead of a click.",
  },
  {
    actual:
      "The word is black, without the highlight. Replace the `StaticRange` line with `const range = new Range(); range.selectNodeContents(text)` and the word is red.",
    expected: "The word is red, the highlight's color.",
    id: "webkit-highlight-hidden-text",
    impact:
      "Syntax highlighters that use `StaticRange` lose their colors in code that starts hidden, in a closed tab panel for example, until they register the ranges again. The opui docs highlighter renews its ranges when hidden code is revealed.",
    issues: [],
    project: "WebKit",
    search: [
      "highlight StaticRange display none",
      "CSS.highlights StaticRange not painted",
      "custom highlight hidden element shown",
    ],
    seenIn,
    status: "to file",
    steps: [
      "Open the test case. The script highlights the hidden text with a `StaticRange`, waits two animation frames and shows the `pre`.",
      'Look at the word "highlighted".',
    ],
    summary:
      "A custom highlight (`CSS.highlights`) is registered with a `StaticRange` over the text of a `display: none` element. A frame renders, then the element is shown. WebKit paints the text without the highlight. With a live `Range` over the same text, WebKit paints the highlight. Chromium and Firefox paint it with either range.",
    title:
      "A custom highlight with a StaticRange isn't painted on text that was display: none when a frame rendered after the range was added",
    tracker: { component: "CSS", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_HIGHLIGHT_HIDDEN_TEXT" },
    workaround:
      "`src/utils/syntax-highlight.ts` registers the ranges again when hidden code is revealed, which `tests/e2e/docs.spec.ts` checks.",
  },
  {
    actual:
      "The lines for the modal dialog, the dialog and the popover read `display none, opacity 0`. The line for the div reads `display block` and an opacity of about 0.7.",
    expected:
      "Every line reads `display block` and an opacity of about 0.7, as in Chromium: each element keeps showing while it fades out.",
    id: "webkit-dialog-exit-transition",
    impact:
      "opui's Dialog, Drawer and Menu, and their backdrops, disappear at once when they close in Safari instead of fading or sliding out.",
    issues: [],
    project: "WebKit",
    search: [
      "dialog exit transition display allow-discrete",
      "popover close transition overlay",
      "transition-behavior allow-discrete dialog",
    ],
    seenIn,
    status: "to file",
    steps: [
      "Open the test case. The script opens and closes a modal dialog, a dialog, a popover and a div with an `open` attribute in turn, each with the same transition.",
      "Read the console: one line per element, 300ms after it closes.",
    ],
    summary:
      "Each element fades in over 1s from `@starting-style` and should fade out over 1s when it closes, with `display` and `overlay` transitioned with `allow-discrete` so it stays shown until the fade ends. WebKit runs the exit transition on a `div` that loses its `open` attribute, but a `<dialog>` closed with `close()`, after `showModal()` or `show()`, and a popover closed with `hidePopover()` take `display: none` and opacity 0 in the same frame.",
    title:
      "A dialog or popover doesn't run its display exit transition when it closes",
    tracker: { component: "CSS", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_DIALOG_EXIT_TRANSITION" },
    workaround:
      "None: the components close at once in Safari, and the repro in `tests/e2e/engines.spec.ts` is an expected failure until it passes.",
  },
  {
    actual:
      "Every line says `different`. If a case reads `same`, check it alone, with only its two `div`s in the body.",
    expected: "Every line says `same`, as in Chromium and Firefox.",
    id: "webkit-inner-text-hidden-nodes",
    impact:
      "Text checks that compare server-rendered and hydrated markup fail in WebKit only: opui's Avatar, Message, Stepper and Tooltip cases in `tests/e2e/example-text.spec.ts`.",
    issues: [],
    project: "WebKit",
    search: [
      "innerText whitespace",
      "innerText comment node",
      "innerText absolutely positioned",
      "innerText grid",
    ],
    seenIn,
    status: "to file",
    steps: [
      "Open the test case. The script opens the two popovers, then reads `innerText` of both versions of each case.",
      "Read the console: one line per case, with both strings.",
    ],
    summary:
      "Whitespace-only text and comments between elements don't render, so they shouldn't change `innerText`. Each case renders the same elements twice: once with the whitespace a server template writes and once tight, with the comment markers a framework writes for hydration. Chromium and Firefox return the same string for each pair. WebKit returns different strings for all six. The cases involve an open popover, visually hidden spans (`position: absolute`, `clip-path: inset(50%)`), grid items and a table.",
    title:
      "innerText of the same rendered elements differs depending on the whitespace and comments between them",
    tracker: { component: "DOM", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_INNER_TEXT_HIDDEN_NODES" },
    workaround:
      "None. The cases are expected differences in `tests/expectations.ts` for the `example-text` check.",
  },
  {
    actual: "Option 3 stays checked.",
    expected: "Option 1 is checked.",
    id: "webkit-radio-no-wrap",
    impact:
      "Tab components built on native radio buttons, like opui's Tabs, can't wrap from the last tab to the first in Safari.",
    issues: [],
    project: "WebKit",
    search: [
      "radio arrow keys wrap",
      "radio group last first arrow",
      "radio button keyboard navigation",
    ],
    seenIn,
    status: "to file",
    steps: [
      "Open the test case.",
      `Click Option 3. ${safariFocus} Then press Right Arrow twice, to Option 3.`,
      "Press Right Arrow.",
    ],
    summary:
      "In a group of three radio buttons, Right Arrow on the last one should check the first one, as Chromium and Firefox do. WebKit stops at the last radio.",
    title:
      "Right Arrow on the last radio button of a group doesn't move to the first one",
    tracker: { component: "Forms", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_RADIO_NO_WRAP" },
    workaround:
      "None. The Tabs wrap test in `tests/e2e/interaction.spec.ts` is marked as an expected failure in WebKit.",
  },
  {
    actual:
      "Option 2 isn't checked: WebKit takes Left Arrow as the previous radio.",
    expected: "Option 2, to the left of Option 1, is checked.",
    id: "webkit-radio-rtl-arrows",
    impact:
      "In Safari the arrow keys move against the reading direction in right-to-left Tabs and ToggleGroups, which opui's docs note.",
    issues: [],
    project: "WebKit",
    search: [
      "radio rtl arrow keys",
      "radio right-to-left Left Arrow",
      "arrow key direction rtl radio",
    ],
    seenIn,
    status: "to file",
    steps: [
      "Open the test case.",
      `Click Option 1, at the right. ${safariFocus}`,
      "Press Left Arrow.",
    ],
    summary:
      'In a `dir="rtl"` group of radio buttons, the radios run from right to left, so Left Arrow should move to the next radio and Right Arrow to the previous one, as Chromium and Firefox do. WebKit takes Left Arrow as the previous radio in right-to-left text too.',
    title:
      "Left Arrow moves to the previous radio button in a right-to-left radio group instead of the next one",
    tracker: { component: "Forms", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_RADIO_RTL_ARROWS" },
    workaround:
      "None. The right-to-left Tabs and ToggleGroup tests in `tests/e2e/interaction.spec.ts` are marked as expected failures in WebKit.",
  },
  {
    id: "webkit-range-idle-redraw",
    impact:
      "Every Theme builder action is slow in WebKit, and its e2e tests have timed out in the WebKit engine job.",
    issues: [],
    project: "WebKit",
    search: [
      "view-timeline idle",
      "scroll-driven animation repaint",
      "animation-timeline continuous rendering",
    ],
    seenIn: "Playwright's WebKit 26.6 (WebKitGTK 2.52)",
    status: "needs a repro",
    summary:
      "With nothing changing, `/theme-builder/` renders a new frame about every 45 ms in WebKit, and the main thread is busy for 3.5 s of every 4 s. It comes from the fill animation of two Range inputs 1,900px below the viewport (`ui-range-fill` on the `--ui-range-thumb` view timeline): with their animation off it is 0.4 s. Chromium shows no idle cost. A plain page with the same Range markup and `dist/opui.css` costs only 0.1 to 0.2 s per 3 s, so the repro still needs the part of the builder that makes it expensive. Next: record `/theme-builder/` at idle in Safari's Web Inspector Timelines; if Safari renders frames too, add the builder's pieces to a plain Range page one at a time (its containers, `content-visibility: auto`, the `.ui-palette` panes, the page's custom properties) until the cost appears.",
    title:
      "A scroll-driven animation on a view timeline keeps the page rendering frames while nothing changes",
    tracker: { component: "Animations", kind: "webkit" },
    workaround:
      "None yet. The fill animation is in `packages/opui/css/components/range.css`, and the Theme builder's two Range inputs in `src/components/ThemeBuilder/PreviewSpecimen.astro`. Once there is a repro, add its reason to `tests/expectations.ts` with the repro in `tests/e2e/engines.spec.ts`.",
  },
  {
    actual:
      "`after reset: value banana, selected option Banana, selectedcontent Apple`: the button still shows the picked option.",
    expected:
      "`after reset: value banana, selected option Banana, selectedcontent Banana`.",
    id: "webkit-selectedcontent-reset",
    impact:
      "Every customizable select in a form shows a stale option after a reset, so the button disagrees with the value the form submits. opui's SelectButton renders this markup in every framework.",
    issues: [
      {
        href: "https://bugzilla.mozilla.org/show_bug.cgi?id=1974276",
        note: "Firefox's implementation, which lists a reset among the steps that refresh `<selectedcontent>`",
      },
    ],
    project: "WebKit",
    search: [
      "selectedcontent reset",
      "selectedcontent form reset",
      "base-select reset",
    ],
    seenIn,
    status: "to file",
    steps: [
      "Open the test case.",
      "Pick Apple in the select.",
      "Click Reset and read the console line.",
    ],
    summary:
      "A customizable select (`appearance: base-select`) in a form starts with Banana selected. After the user picks Apple and the form resets, `select.value` is back at `banana` and the selected option is Banana, but `<selectedcontent>` keeps showing Apple. Picking another option or setting `option.selected` refreshes it. It happens whether or not the starting option has the `selected` attribute. Chromium 158 refreshes it on a reset; Chromium 153 has the bug only when the starting option has the attribute, and Chromium 157 had it too.",
    title:
      "<selectedcontent> keeps showing the picked option after a form reset returns the select to its default",
    tracker: { component: "Forms", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_SELECTEDCONTENT_RESET" },
    workaround:
      "None in the components. `tests/e2e/example-state.spec.ts` checks the button's text after a reset in the Form fixture of every framework, an expected failure in WebKit, like the repro in `tests/e2e/engines.spec.ts`.",
  },
  {
    actual:
      'The popover sits above the button by the page scroll: -2000px. Remove the `scrollTo` line and it opens right below the button. For the popover case, write `<div id="container" popover="manual">` and `</div>` in place of the `dialog` tags and call `showPopover()` instead of `showModal()`.',
    comment:
      'Another case, on a scrolled page: a popover anchored to a button inside a modal `<dialog>` (through its invoker, placed with `position-area: block-end span-inline-end`) opens right below the button at the top of the page, but on a page scrolled down 2000px WebKit moves it up by 2000px, out of view. The same happens with a `popover="manual"` container in place of the dialog. A popover anchored in the normal page flow is placed right on the scrolled page, and Chromium and Firefox place it right in every case.',
    expected:
      "The popover opens right below the button: the console reads 0px.",
    id: "webkit-top-layer-anchor",
    impact:
      "In opui, menus and tooltips in a dialog, drawer or menu far down a page open far above their trigger in Safari.",
    issues: [
      {
        href: "https://bugs.webkit.org/show_bug.cgi?id=301023",
        note: "the open bug: if it's still open and its test case has no scrolled page, comment there with this one",
      },
      {
        href: "https://bugs.webkit.org/show_bug.cgi?id=304551",
        note: "incorrect anchor positioning when a fixed-positioned element and its anchor are both in the top layer, closed as a duplicate of 301023",
      },
    ],
    project: "WebKit",
    search: [
      "anchor top layer scroll",
      "anchor positioning dialog scroll",
      "position-area popover dialog scrolled",
    ],
    seenIn,
    status: "to comment on",
    steps: [
      "Open the test case. The script scrolls the page down 2000px and opens the modal dialog.",
      "Click Open in the dialog.",
      "Read the console line.",
    ],
    summary:
      'A popover opened from a button inside a modal `<dialog>` is anchored to that button through its invoker and placed with `position-area: block-end span-inline-end`. At the top of the page it opens right below the button. On a scrolled page, WebKit moves it up by the page\'s scroll offset, out of view. The same happens when the button is inside a `popover="manual"` instead of a dialog. A popover anchored in the normal page flow is placed right on a scrolled page, and Chromium and Firefox place it right in every case.',
    title:
      "A popover anchored to a button inside a modal dialog or another popover is offset by the page scroll",
    tracker: { component: "CSS", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_TOP_LAYER_ANCHOR" },
    workaround:
      "None. The overlay scenarios it breaks carry `failingIn` in `tests/e2e/stress-overlays.ts`, and the dialog tests in `tests/e2e/interaction.spec.ts` are marked as expected failures in WebKit.",
  },
  {
    id: "ios-one-time-code-width",
    impact:
      "In opui's OneTimeCode, the last typed character hides behind the next box's slot on iOS.",
    issues: [],
    project: "iOS Safari",
    search: [
      "field-sizing content letter-spacing",
      "field-sizing iOS caret",
      "input field-sizing last character",
    ],
    actual:
      "The last typed digit doesn't show in its box while the second field has focus.",
    expected:
      "Every digit, the sixth too, shows in its box in the second field, as in desktop browsers.",
    seenIn: "iOS Safari, by hand (the e2e projects run desktop WebKit)",
    status: "needs a repro",
    steps: [
      "Run `pnpm dev --host` and open `/dev/todo/example/ios-one-time-code/` on an iPhone or iPad on the same network.",
      "Tap each field and type six digits, one at a time. The first field has the iOS block from `css/compat/one-time-code.css`, which gives the input a fixed width. The second undoes it, so the input sizes itself to its text with `field-sizing: content`.",
      "Watch the last box while the second field has focus.",
    ],
    summary:
      "On iOS, an input sized with `field-sizing: content` and wide `letter-spacing` doesn't show the last typed character while it has focus. Desktop WebKit shows it, so it has to be checked on a device with the steps below, then reduced to a plain input for a report.",
    title:
      "An input sized with field-sizing: content and wide letter-spacing hides the last typed character while it has focus",
    tracker: { component: "Forms", kind: "webkit" },
    tracks: { engineGate: "packages/opui/css/compat/one-time-code.css" },
    workaround:
      "`packages/opui/css/compat/one-time-code.css` gives the input a fixed width on iOS, behind `@supports (-webkit-touch-callout: none)`.",
  },
  {
    id: "ios-submenu-anchor",
    impact:
      "In opui's Menu on iPhone and iPad, a submenu sits next to the whole menu instead of level with the item that opened it.",
    issues: [],
    project: "iOS Safari",
    search: [
      "implicit anchor commandfor iOS",
      "popover implicit anchor nested",
      "position-area submenu iOS",
    ],
    actual:
      "The second submenu isn't placed at Export, the item that opened it.",
    expected:
      "The second submenu opens level with Export, as in desktop browsers.",
    seenIn: "iOS Safari, by hand (the e2e projects run desktop WebKit)",
    status: "needs a repro",
    steps: [
      "Run `pnpm dev --host` and open `/dev/todo/example/ios-submenu-anchor/` on an iPhone or iPad on the same network.",
      "Open File, then Export, in both menus. The first menu has the iOS block from `css/compat/menu.css`, which anchors the submenu to the whole menu, so its top lines up with New. The second undoes the block, so the submenu uses Export as its anchor.",
      "Compare where the second submenu opens with Export.",
    ],
    summary:
      "On iOS, Safari doesn't place a submenu popover at the menu item that opened it, the implicit anchor its `commandfor` button gives it. Desktop WebKit places it there, so it has to be checked on a device with the steps below, then reduced to a plain popover inside a popover for a report.",
    title:
      "A popover opened from a button inside another popover isn't placed at its implicit anchor on iOS",
    tracker: { component: "CSS", kind: "webkit" },
    tracks: { engineGate: "packages/opui/css/compat/menu.css" },
    workaround:
      "`packages/opui/css/compat/menu.css` anchors each submenu to its parent menu on iOS, behind `@supports (-webkit-touch-callout: none)`.",
  },
] satisfies UpstreamBug[]
