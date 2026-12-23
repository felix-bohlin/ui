import type { UpstreamBug } from "./types"

const seenIn = "Playwright's WebKit 26.6 (Playwright 1.63.0)"

const focusOption1 =
  "Give Option 1 focus. In Safari on macOS, a click doesn't focus a radio button: press Option+Tab until Option 1 has focus, or plain Tab if Safari Settings, Advanced, **Press Tab to highlight each item on a webpage** is on."

export const webkit = [
  {
    actual:
      "From Option 4 on, every line reads `input at 246px of 256px`, the end edge of the strip, and `label fully in view: false`. With `focus()`, Option 6 reads `input at 123px of 256px`.",
    context:
      "Its Tabs component is built on native radio buttons. When the tabs don't fit, the tab list scrolls sideways. In Safari, the tab that the arrow keys move to stays mostly hidden at the edge of the list.",
    docs: [
      {
        note: "The tab that the arrow keys move to stays mostly hidden at the edge of the list.",
        section: "tabs#overflow",
      },
    ],
    expected:
      "When the arrow keys move focus to a radio out of view, the strip scrolls it to about the middle, as `focus()` and Tab do. The last line of step 4 reads `radio-8: ... label fully in view: true`, as in Chromium and Firefox.",
    id: "webkit-arrow-focus-scroll",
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
      focusOption1,
      "Press Right Arrow seven times, to Option 8.",
      "Read the console lines.",
      "Reload the page.",
      'Run `document.getElementById("radio-6").focus()` in the console.',
      "Read the line it logs.",
    ],
    summary:
      "A row of radio buttons sits in a grid that scrolls sideways. Each input is visually hidden in the middle of its label (`position: absolute`, `clip-path: inset(50%)`, 1ch wide). This is the usual markup for tabs and segmented controls built on native radios. When `focus()` or Tab moves focus to a radio out of view, WebKit scrolls the strip to center it. When the arrow keys move focus, WebKit scrolls only until the input touches the end edge of the strip. Most of its label stays out of view. Chromium and Firefox center a radio out of view in both cases.",
    title:
      "Arrow keys scroll a radio button only to the edge of its scroll container, but focus() and Tab center it",
    tracker: { component: "Scrolling", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_ARROW_FOCUS_SCROLL" },
    workaround:
      "None. The overflow Tabs test in `tests/e2e/interaction.spec.ts` is marked as an expected failure in WebKit.",
  },
  {
    actual:
      "The line counts scroll events, 8 in one run. `scrollTop` goes back and forth by a pixel.",
    context:
      "Its docs site has a Theme builder. Applying a theme there moves the controls by 14.5px. In WebKit, the controls then shift by a pixel on every layout, so a click that waits for a control to stop moving times out. For now the builder's tests press Enter on those controls instead of clicking them.",
    expected:
      "The line reads `scroll events while only the text outside the scroller changed: 0`. Nothing inside the scroller changes after the first adjustment.",
    id: "webkit-half-pixel-anchor",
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
      "Open the test case. The script scrolls the scroller and shrinks the first item by 14.5px. Scroll anchoring then adjusts `scrollTop` by a fractional amount. Next, the script changes the text of a visually hidden element outside the scroller 30 times, once per frame.",
      "Read the console line.",
    ],
    summary:
      "Scroll anchoring can adjust a scroll container by a fractional amount. Here an item above the anchor shrinks from 100px to 85.5px. After that, every layout moves the container back and forth by a pixel and fires a `scroll` event. This happens even when the only change is the text of an element outside the container. Chromium and Firefox fire no scroll events.",
    title:
      "A scroll container jumps back and forth by a pixel on every layout after scroll anchoring moves it by half a pixel",
    tracker: { component: "Scrolling", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_HALF_PIXEL_ANCHOR" },
    workaround:
      "The Theme builder's undo test in `tests/e2e/theme-builder.spec.ts` activates the mood chips with Enter instead of a click.",
  },
  {
    actual:
      "The word is black, without the highlight. If you replace the `StaticRange` line with `const range = new Range(); range.selectNodeContents(text)`, the word is red.",
    context:
      "Its docs site colors code with custom highlights over `StaticRange` objects. Code that starts hidden, for example in a closed tab panel, has no colors in Safari when it appears. For now the docs register the ranges again when hidden code is shown.",
    expected: "The word is red, the color of the highlight.",
    id: "webkit-highlight-hidden-text",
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
      "Open the test case. The script highlights the hidden text with a `StaticRange`, waits two animation frames and then shows the `pre`.",
      'Look at the word "highlighted".',
    ],
    summary:
      "A page registers a custom highlight (`CSS.highlights`) with a `StaticRange` over the text of a `display: none` element. A frame renders, then the page shows the element. WebKit paints the text without the highlight. With a live `Range` over the same text, WebKit paints the highlight. Chromium and Firefox paint it with either kind of range.",
    title:
      "A custom highlight with a StaticRange stays unpainted after its hidden text is shown",
    tracker: { component: "CSS", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_HIGHLIGHT_HIDDEN_TEXT" },
    workaround:
      "`src/utils/syntax-highlight.ts` registers the ranges again when hidden code is revealed, which `tests/e2e/docs.spec.ts` checks.",
  },
  {
    actual:
      "The lines for the modal dialog, the dialog and the popover read `display none, opacity 0`. Only the line for the div reads `display block` and an opacity of about 0.7.",
    context:
      "Its Dialog, Drawer and Menu components fade or slide out when they close. In Safari, they and their backdrops disappear at once instead.",
    docs: [
      {
        note: "The dialog and its backdrop disappear at once when it closes, without fading out.",
        section: "dialog#basics",
      },
      {
        note: "The drawer and its backdrop disappear at once when it closes, without sliding out.",
        section: "drawer#basics",
      },
      {
        note: "The menu disappears at once when it closes, without fading out.",
        section: "menu#basics",
      },
    ],
    expected:
      "Every line reads `display block` and an opacity of about 0.7, as in Chromium. Each element stays visible while it fades out.",
    id: "webkit-dialog-exit-transition",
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
      "Open the test case. The script opens and closes four elements in turn, each with the same transition: a modal dialog, a dialog, a popover and a div with an `open` attribute.",
      "Read the console. It logs one line per element, 300ms after the element closes.",
    ],
    summary:
      "Each element fades in over 1s from `@starting-style`. It should fade out over 1s when it closes. `display` and `overlay` transition with `allow-discrete`, so the element should stay visible until the fade ends. WebKit runs this exit transition on a `div` that loses its `open` attribute. But a `<dialog>` closed with `close()` (after `showModal()` or `show()`) and a popover closed with `hidePopover()` get `display: none` and opacity 0 in the same frame.",
    title:
      "A dialog or popover disappears at once when it closes instead of running its exit transition",
    tracker: { component: "CSS", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_DIALOG_EXIT_TRANSITION" },
    workaround:
      "None: the components close at once in Safari, and the repro in `tests/e2e/engines.spec.ts` is an expected failure until it passes.",
  },
  {
    actual: "Every line says `different`.",
    context:
      "Its tests check that each framework renders the same text, before and after hydration. In WebKit only, `innerText` differs for its Avatar, Message, Stepper and Tooltip examples, so these checks fail.",
    expected: "Every line says `same`, as in Chromium and Firefox.",
    id: "webkit-inner-text-hidden-nodes",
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
      "Open the test case. The script opens the two popovers. Then it reads the `innerText` of both copies of each case.",
      "Read the console. It logs one line per case, with both strings.",
    ],
    summary:
      "Whitespace-only text and comments between elements don't render. So they shouldn't change `innerText`. Each case renders the same elements twice. The first copy has the whitespace a server template writes. The second copy is tight, with the comment markers a framework writes for hydration. Chromium and Firefox return the same string for each pair. WebKit returns different strings for all six pairs. The cases use an open popover, visually hidden spans (`position: absolute`, `clip-path: inset(50%)`), grid items and a table.",
    title:
      "innerText changes with the whitespace and comments between elements, though they don't render",
    tracker: { component: "DOM", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_INNER_TEXT_HIDDEN_NODES" },
    workaround:
      "None. The cases are expected differences in `tests/expectations.ts` for the `example-text` check.",
  },
  {
    actual: "Option 3 stays checked.",
    context:
      "Its Tabs component is built on native radio buttons. In Safari, the arrow keys can't move from the last tab back to the first one.",
    docs: [
      {
        note: "The arrow keys stop at the last tab instead of moving on to the first.",
        section: "tabs#basics",
      },
    ],
    expected: "Option 1 is checked.",
    id: "webkit-radio-no-wrap",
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
      focusOption1,
      "Press Right Arrow twice, to Option 3.",
      "Press Right Arrow once more.",
    ],
    summary:
      "In a group of three radio buttons, Right Arrow on the last one should check the first one. Chromium and Firefox do this. WebKit stays on the last radio.",
    title: "Right Arrow on the last radio button doesn't wrap to the first one",
    tracker: { component: "Forms", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_RADIO_NO_WRAP" },
    workaround:
      "None. The Tabs wrap test in `tests/e2e/interaction.spec.ts` is marked as an expected failure in WebKit.",
  },
  {
    actual:
      "Option 1 stays checked. WebKit treats Left Arrow as a move to the previous radio, and there is none before Option 1.",
    context:
      "Its Tabs and ToggleGroup components are built on native radio buttons. On right-to-left pages in Safari, the arrow keys move against the reading direction. Its docs mention this.",
    docs: [
      {
        note: "On a right-to-left page, the arrow keys move against the reading direction.",
        section: "tabs#basics",
      },
      {
        note: "On a right-to-left page, the arrow keys move against the reading direction.",
        section: "toggle#single-select",
      },
    ],
    expected: "Option 2, to the left of Option 1, is checked.",
    id: "webkit-radio-rtl-arrows",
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
      `${focusOption1} It is the one on the right.`,
      "Press Left Arrow.",
    ],
    summary:
      'In a `dir="rtl"` group, the radio buttons run from right to left. So Left Arrow should move to the next radio, and Right Arrow to the previous one. Chromium and Firefox do this. WebKit moves to the previous radio on Left Arrow, even in right-to-left text.',
    title:
      "Left Arrow moves to the previous radio button in a right-to-left group instead of the next one",
    tracker: { component: "Forms", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_RADIO_RTL_ARROWS" },
    workaround:
      "None. The right-to-left Tabs and ToggleGroup tests in `tests/e2e/interaction.spec.ts` are marked as expected failures in WebKit.",
  },
  {
    context:
      "Its Range component fills its track with a scroll-driven animation. On the Theme builder page of its docs site, two Range inputs keep WebKit rendering frames while nothing changes. Every action on that page is slow in WebKit, and the page's tests have timed out there.",
    id: "webkit-range-idle-redraw",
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
      "With nothing changing, the `/theme-builder/` page renders a new frame about every 45 ms in WebKit. The main thread is busy for 3.5 s of every 4 s. The cause is the fill animation of two Range inputs, 1,900px below the viewport (`ui-range-fill` on the `--ui-range-thumb` view timeline). With their animation off, the busy time drops to 0.4 s. Chromium shows no cost at idle. A plain page with the same Range markup and `dist/opui.css` costs only 0.1 to 0.2 s per 3 s. So the repro still needs the part of the builder that makes it expensive. Next step: record `/theme-builder/` at idle in the Timelines tab of Safari's Web Inspector. If Safari renders frames too, add the builder's pieces to a plain Range page one at a time until the cost appears: its containers, `content-visibility: auto`, the `.ui-palette` panes, the page's custom properties.",
    title:
      "A scroll-driven animation on a view timeline keeps rendering frames while nothing changes",
    tracker: { component: "Animations", kind: "webkit" },
    workaround:
      "None yet. The fill animation is in `packages/opui/css/components/range.css`, and the Theme builder's two Range inputs in `src/components/ThemeBuilder/PreviewSpecimen.astro`. Once there is a repro, add its reason to `tests/expectations.ts` with the repro in `tests/e2e/engines.spec.ts`.",
  },
  {
    actual:
      "The line reads `after reset: value banana, selected option Banana, selectedcontent Apple`. The button still shows the option the user picked.",
    context:
      "Its SelectButton component renders a customizable select in every framework. In Safari, after a form reset, the button still shows the old option. So the button disagrees with the value the form submits.",
    docs: [
      {
        note: "After a form reset, the button still shows the option the user picked.",
        section: "select#select",
      },
    ],
    expected:
      "The line reads `after reset: value banana, selected option Banana, selectedcontent Banana`.",
    id: "webkit-selectedcontent-reset",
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
      "Click **Reset**.",
      "Read the console line.",
    ],
    summary:
      "A customizable select (`appearance: base-select`) sits in a form and starts with Banana selected. The user picks Apple, then the form resets. `select.value` is back at `banana` and the selected option is Banana. But `<selectedcontent>` still shows Apple. Picking another option or setting `option.selected` updates it. The bug happens whether or not the starting option has the `selected` attribute. The HTML spec's reset algorithm for `select` ends by updating its descendant `selectedcontent` elements (https://html.spec.whatwg.org/multipage/form-elements.html#the-select-element). Chromium updates it on a reset since version 158.",
    title: "<selectedcontent> still shows the picked option after a form reset",
    tracker: { component: "Forms", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_SELECTEDCONTENT_RESET" },
    workaround:
      "None in the components. `tests/e2e/example-state.spec.ts` checks the button's text after a reset in the Form fixture of every framework, an expected failure in WebKit, like the repro in `tests/e2e/engines.spec.ts`.",
  },
  {
    actual:
      "On macOS, the select is a list one row high that shows only Denmark. A click opens nothing. It picks the row under the pointer and drops the other option: the line reads `picked: 1 (Denmark), open: false`.",
    context:
      'Its Select docs show a `<select multiple size="1">` as a drop-down. In Safari on a Mac, the user sees one option, and a click drops the others without a word. For now the component gives the list the height of several rows there.',
    docs: [
      {
        note: "On a Mac, the select lists its options in the field instead of opening the picker.",
        section: "select#multiple",
      },
    ],
    expected:
      "The select is a drop-down that shows the number of picked options. A click opens its picker, and the line reads `picked: 2 (Denmark, Norway), open: true`.",
    id: "webkit-select-multiple-dropdown",
    issues: [
      {
        href: "https://bugs.webkit.org/show_bug.cgi?id=309606",
        note: "filed: the picker of a multiple select with size 1 on desktop",
      },
      {
        href: "https://github.com/WebKit/WebKit/pull/75555",
        note: "renders it as a drop-down on macOS behind a preference",
      },
      {
        href: "https://github.com/WebKit/WebKit/pull/79770",
        note: "turns the preference on, in WebKit's main branch since 5 November 2026 (325870@main): wait for a Safari release with it",
      },
    ],
    project: "WebKit",
    search: [],
    seenIn,
    status: "filed",
    steps: [
      "Open the test case in Safari on a Mac.",
      "Click the select.",
      "Read the select and the line under it.",
    ],
    summary:
      'A `<select multiple size="1">` starts with two options picked. WebKit on desktop shows it as a list one row high, also with `appearance: base-select` on the select and its `::picker(select)`. Chromium shows a drop-down with the number of picked options and opens a picker, as WebKit does on iOS.',
    title:
      '<select multiple size="1"> is a list one row high instead of a drop-down on macOS',
    tracker: { component: "Forms", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_SELECT_MULTIPLE_DROPDOWN" },
    workaround:
      "`packages/opui/css/compat/select.css` gives the select the height of its options, up to four rows, behind the desktop WebKit gate. It sizes the select with `field-sizing: content`, which leaves a drop-down one line high, so it does no harm in a Safari with the fix.",
  },
  {
    actual:
      'The popover sits 2000px above the button, the amount of the page scroll. The console reads `popover top minus trigger bottom: -2000px`. Without the `scrollTo` line, it opens right below the button. To test the popover case, replace the `dialog` tags with `<div id="container" popover="manual">` and `</div>`, and call `showPopover()` instead of `showModal()`.',
    context:
      "Its menus and tooltips can open inside a dialog, a drawer or another menu. Far down a page in Safari, they open far above the button that opened them.",
    docs: [
      {
        note: "Far down a page, a submenu opens far above the item that opened it.",
        section: "menu#submenu",
      },
    ],
    expected:
      "The popover opens right below the button. The console reads `popover top minus trigger bottom: 0px`.",
    id: "webkit-top-layer-anchor",
    issues: [
      {
        href: "https://bugs.webkit.org/show_bug.cgi?id=324348",
        note: "fixed in WebKit's main branch since 20 September 2026 (321475@main) and in its 7625.2 release branch, but not in 7625.1.29: once Safari is seen to place it right, give that version as the `fixedIn` in `tests/expectations.ts`",
      },
      {
        href: "https://bugs.webkit.org/show_bug.cgi?id=301023",
        note: "an anchor that comes later in the tree isn't found, fixed in April 2026: not this bug",
      },
      {
        href: "https://bugs.webkit.org/show_bug.cgi?id=304551",
        note: "incorrect anchor positioning when a fixed-positioned element and its anchor are both in the top layer, closed as a duplicate of 301023",
      },
    ],
    project: "WebKit",
    search: [],
    seenIn,
    status: "filed",
    steps: [
      "Open the test case. The script scrolls the page down 2000px and opens the modal dialog.",
      "Click **Open** in the dialog.",
      "Read the console line.",
    ],
    summary:
      'A popover is anchored to a button inside a modal `<dialog>`, through its invoker. It is placed with `position-area: block-end span-inline-end`. At the top of the page, it opens right below the button. On a scrolled page, WebKit moves it up by the page scroll, out of view. The same happens when the button is inside a `popover="manual"` instead of a dialog. A popover anchored in the normal page flow is placed correctly on a scrolled page. Chromium and Firefox place it correctly in every case.',
    title:
      "A popover anchored inside a modal dialog or another popover moves up by the page scroll",
    tracker: { component: "CSS", kind: "webkit" },
    tracks: { engineBug: "WEBKIT_TOP_LAYER_ANCHOR" },
    workaround:
      "None. The overlay scenarios it breaks carry `failingIn` in `tests/e2e/stress-overlays.ts`, and the dialog tests in `tests/e2e/interaction.spec.ts` are marked as expected failures in WebKit.",
  },
  {
    actual:
      "The last typed digit doesn't show in its box while the second field has focus.",
    context:
      "Its OneTimeCode component shows each character of a code in its own box. On iOS, the last typed character hides behind the slot of the next box. For now the component gives the input a fixed width on iOS.",
    expected:
      "Every digit shows in its box in the second field, the sixth one too, as in desktop browsers.",
    id: "ios-one-time-code-width",
    issues: [],
    project: "iOS Safari",
    search: [
      "field-sizing content letter-spacing",
      "field-sizing iOS caret",
      "input field-sizing last character",
    ],
    seenIn: "iOS Safari, by hand (the e2e projects run desktop WebKit)",
    status: "needs a repro",
    steps: [
      "Run `pnpm dev --host`.",
      "On an iPhone or iPad on the same network, open `/dev/todo/example/ios-one-time-code/`.",
      "Tap the first field and type six digits, one at a time. This field has the iOS workaround from `css/compat/one-time-code.css`, which gives the input a fixed width.",
      "Tap the second field and type six digits, one at a time. This field undoes the workaround, so the input sizes itself to its text with `field-sizing: content`.",
      "Watch the last box while the second field has focus.",
    ],
    summary:
      "On iOS, an input sized with `field-sizing: content` and wide `letter-spacing` hides the last typed character while it has focus. Desktop WebKit shows it. So it needs a check on a device with the steps below. Then it needs a reduced test case with a plain input before it can be filed.",
    title:
      "An input with field-sizing: content and wide letter-spacing hides the last typed character while focused",
    tracker: { component: "Forms", kind: "webkit" },
    tracks: { engineGate: "packages/opui/css/compat/one-time-code.css" },
    workaround:
      "`packages/opui/css/compat/one-time-code.css` gives the input a fixed width on iOS, behind `@supports (-webkit-touch-callout: none)`.",
  },
  {
    actual:
      'The line reads `picked: 3 (Denmark, Finland, Norway), events: input, change`, but the select still shows "2 items". It keeps the count it had when the page loaded, whatever the user picks.',
    checkedIn: "27.2.1",
    context:
      'Its Select docs show a `<select multiple size="1">`, which shows the number of picked options. On iPhone, that number stays at its first value after the user picks other options, so the field disagrees with what the form submits.',
    docs: [
      {
        note: "The number of picked options stays at its first value after a pick.",
        section: "select#multiple",
      },
    ],
    expected:
      'The select shows "3 items", the number of picked options, as the line under it says.',
    id: "ios-select-multiple-count",
    issues: [
      {
        href: "https://bugs.webkit.org/show_bug.cgi?id=321964",
        note: "fixed in WebKit's main branch since 17 August 2026 (319325@main) and in its 7626 release branch, but not in 7625.2 from October 2026: wait for an iOS release with it",
      },
    ],
    project: "iOS Safari",
    search: [],
    seenIn:
      "iOS 27.2.1 on an iPhone, in Brave, which renders with the system WebKit",
    status: "filed",
    steps: [
      'Open the test case on an iPhone. The select shows "2 items", and the line under it reads `picked: 2 (Denmark, Norway), events: none`.',
      "Tap the select, pick Finland and close the picker.",
      "Read the select and the line under it.",
    ],
    summary:
      'On iPhone, a `<select multiple>` shows as one line with the number of picked options: "2 items" with two picked. When the user picks or unpicks an option in the picker, the selection changes: `selectedOptions` has the new options, and `input` and `change` fire. But the select still shows "2 items". The same happens with `size="1"` and with `appearance: base-select`, on the select alone or on the select and its `::picker(select)`.',
    title:
      "The number of picked options in a <select multiple> doesn't update after a pick on iOS",
    tracker: { component: "Forms", kind: "webkit" },
    workaround:
      "None: the Multiple example on the Select page shows the number of picked options, which stays at its first value on iOS.",
  },
  {
    actual:
      "The second submenu isn't placed at Export, the item that opened it, or opens out of view.",
    context:
      "Its Menu component should open a submenu level with the item that opened it. On iPhone and iPad, Safari hasn't always placed it there. For now the component anchors each submenu to the whole menu on iOS, so it sits next to the menu instead of next to the item.",
    expected:
      "The second submenu opens level with Export, as in desktop browsers.",
    id: "ios-submenu-anchor",
    issues: [
      {
        href: "https://bugs.webkit.org/show_bug.cgi?id=301670",
        note: "WebKit's own test of a popover's implicit anchor fails on iOS: maybe the same bug",
      },
      {
        href: "https://bugs.webkit.org/show_bug.cgi?id=324348",
        note: "the submenu moves up by the page scroll, fixed in WebKit's 7625.2 release branch",
      },
    ],
    project: "iOS Safari",
    search: [
      "implicit anchor commandfor iOS",
      "popover implicit anchor nested",
      "position-area submenu iOS",
    ],
    seenIn:
      "iOS Safari, by hand (the e2e projects run desktop WebKit). iOS 27.2.1 places it right on a page that isn't scrolled",
    status: "needs a repro",
    steps: [
      "On an iPhone or iPad, open `/dev/todo/example/ios-submenu-anchor/` on the pull request's preview, or on the same network after `pnpm dev --host`.",
      "Scroll down to the menus. A scrolled page is part of the check: `webkit-top-layer-anchor` only happens there.",
      "In the first menu, open File, then Export. This menu has the iOS workaround from `css/compat/menu.css`, which anchors the submenu to the whole menu.",
      "In the second menu, open File, then Export. This menu undoes the workaround, so the submenu uses Export as its anchor.",
      "Look for PDF in the second menu. It should be right below or above Export on an upright iPhone, and beside Export with the phone sideways or on an iPad.",
    ],
    summary:
      "An earlier check on iOS found a submenu popover away from the menu item that opened it. That item's `commandfor` button gives the popover its implicit anchor. iOS 27.2.1 places it right on a page that isn't scrolled. On a scrolled page, WebKit before the fix for bug 324348 moves it up by the page scroll, out of view, and the workaround avoids that. So the workaround stays for the iOS versions without the fix, and the steps below show whether a device has it.",
    title:
      "A popover opened from a button inside another popover isn't placed at its implicit anchor on iOS",
    tracker: { component: "CSS", kind: "webkit" },
    tracks: { engineGate: "packages/opui/css/compat/menu.css" },
    workaround:
      "`packages/opui/css/compat/menu.css` anchors each submenu to its parent menu on iOS, behind `@supports (-webkit-touch-callout: none)`.",
  },
] satisfies UpstreamBug[]
