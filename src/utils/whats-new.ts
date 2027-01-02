import type { FrameworkId } from "./framework"

type Note = string | Partial<Record<FrameworkId | "default", string>>

const components = (note: string) => ({
  astro: note,
  react: note,
  solid: note,
  svelte: note,
  vue: note,
})

const slots = (note: string) => ({ astro: note, vue: note })

const ROUTER_LINKS = {
  react: "Next's <code>Link</code>",
  solid: "Solid Router's <code>A</code>",
  vue: "Nuxt's <code>NuxtLink</code>",
}

const ROUTER_PROPS = {
  react:
    " Its own props, like <code>prefetch</code> and <code>scroll</code>, are typed.",
  solid:
    " Its own props, like <code>activeClass</code> and <code>end</code>, are typed.",
  vue: "",
}

const routed = (note: (link: string, typed: string) => string) => ({
  react: note(ROUTER_LINKS.react, ROUTER_PROPS.react),
  solid: note(ROUTER_LINKS.solid, ROUTER_PROPS.solid),
  vue: note(ROUTER_LINKS.vue, ROUTER_PROPS.vue),
})

export const whatsNew = {
  accordion: [
    {
      svelte: `<a href="#binding"><code>bind:open</code></a> keeps a bound value in step with the accordion, also when it was opened before the page hydrated.`,
    },
    `Themes can set <a href="#api"><code>--ui-accordion-summary-font-size</code></a>, <code>--ui-accordion-summary-font-weight</code>, <code>--ui-accordion-summary-padding-block</code>, <code>--ui-accordion-padding-inline</code>, and <code>--ui-accordion-summary-open-bg-color</code> and <code>--ui-accordion-summary-open-text-color</code> for an open summary, as the bootstrap, govuk and shadcn themes do.`,
    `Themes can set <a href="#api"><code>--ui-accordion-summary-bg-color</code></a> and <code>--ui-accordion-summary-text-color</code> for a filled summary, <code>--ui-accordion-summary-border-color</code> for a line under it, <code>--ui-accordion-bg-color</code> and <code>--ui-accordion-border-color</code> to box a plain accordion, and <code>--ui-accordion-padding</code>, <code>--ui-accordion-content-font-size</code> and <code>--ui-accordion-icon-size</code>, as the brutalist theme does.`,
    slots(
      `Breaking: no <code>role="region"</code>, <code>aria-labelledby</code> or <code>aria-controls</code>. <a href="#accessibility"><code>details</code> and <code>summary</code></a> announce the disclosure on their own.`,
    ),
    `Themes can set <a href="#api"><code>--ui-card-padding</code></a>.`,
    `Breaking: <code>--_border-radius</code> is <code>--_radius</code> (<a href="#under-the-hood">Under the hood</a>).`,
    {
      ...slots(
        `Breaking: <code>Accordion</code> no longer renders <code>.ui-card</code>. Style <a href="#basics"><code>.ui-accordion</code></a> instead.`,
      ),
      html: `Breaking: <code>.ui-card</code> is no longer needed on <a href="#basics"><code>.ui-accordion</code></a>, which <code>card.css</code> styles itself.`,
    },
    `Tonal and elevated <a href="#variants">accordions</a> have a border in the page background color, like cards, so they stay visible on tonal surfaces.`,
    `The <a href="#accessibility">inset focus ring</a> sits at <code>--ui-focus-ring-inset</code> like every other inset ring, and <a href="#variants">elevated and tonal accordions</a> keep a border in forced colors.`,
    slots(
      `Breaking: <a href="#basics"><code>AccordionSummary</code>, <code>AccordionContent</code></a> and <a href="#actions"><code>AccordionActions</code></a> replace the slots, and the root no longer wraps its children in <code>.ui-content</code>.`,
    ),
    {
      default: `<a href="#marker-animation">Marker animation</a> with the <code>markerAnimation</code> prop.`,
      html: `<a href="#marker-animation">Marker animation</a> with <code>.ui-marker-animation-flip</code> or <code>.ui-marker-animation-turn</code>. The marker rotates without a class.`,
    },
    slots(
      `Breaking: a chevron marker by default. The <a href="#custom-marker"><code>marker</code> slot</a> on <code>AccordionSummary</code> replaces it, so move a custom chevron there with <code>.ui-marker</code> or it shows twice.`,
    ),
    {
      html: `Breaking: only the <a href="#custom-marker"><code>svg.ui-marker</code></a> animates. Add <code>.ui-marker</code> to the chevron.`,
    },
    `<a href="#actions">Actions</a> line up with the content and the chevron.`,
    {
      ...components(
        `<a href="#actions"><code>AccordionActions</code></a> take <code>align="start"</code>.`,
      ),
      html: `<a href="#actions">Actions</a> take <code>.ui-align-start</code>.`,
    },
    `Breaking: <code>--_transition</code> is <code>--_motion</code> (or <code>--ui-duration</code> in a theme), which <code>--_duration</code> is derived from, <code>--_svg-transition</code> is gone, the chevron and the open and close transition use <code>--_duration</code> and <code>--_ease</code>, and the group's <code>--_gutter-color</code> is <code>--_divider-border-color</code> (<a href="#under-the-hood">Under the hood</a>).`,
    {
      ...slots(
        `Breaking: an accordion without a <a href="#variants">variant</a> is <code>plain</code>, the page surface with padding, like a card. <code>variant="default"</code> is gone: use <code>variant="transparent"</code> for the previous look.`,
      ),
      html: `Breaking: an accordion without a <a href="#variants">variant class</a> has the page surface and padding, like a card. Add <code>.ui-transparent</code> for the previous look.`,
    },
    `Elevated accordions use <a href="#api"><code>--ui-shadow-elevated</code></a>, the elevated card shadow, also in dark mode. Padding and gaps read the <code>--ui-space-*</code> scale.`,
    `<a href="#variants">Tonal and outlined</a> accordions read <a href="#api"><code>--ui-shadow-surface</code></a>, <code>none</code> unless a theme sets it, and tonal and elevated accordions <code>--ui-border-color-raised</code>.`,
    {
      react: `<a href="#variants">Variants</a> name the default: <code>variant="plain"</code>.`,

      solid: `<a href="#variants">Variants</a> name the default: <code>variant="plain"</code>.`,
      svelte: `<a href="#variants">Variants</a> name the default: <code>variant="plain"</code>.`,
    },
    `Borders read <a href="#api"><code>--ui-border-width</code></a> instead of a hardcoded <code>1px</code>.`,
    `The open <a href="#basics">panel</a> clips with <code>overflow-block: clip</code> while it animates, so it follows the writing mode.`,
    {
      ...components(
        `<a href="#basics"><code>AccordionContent</code></a> is a stack with <code>--ui-space-4</code> between its children and no block margins, like card content, so a body with several elements needs no CSS. Content with inline children keeps the normal flow.`,
      ),
      html: `<a href="#basics"><code>.ui-content</code></a> is a stack with <code>--ui-space-4</code> between its children and no block margins, like card content, so a body with several elements needs no CSS. Content with inline children keeps the normal flow.`,
    },
  ],
  anchor: [
    components(
      `Breaking: <code>Anchor</code> and <code>AnchorContent</code> render a <code>div</code> instead of a <code>span</code>. Pass <a href="#in-a-paragraph"><code>as="span"</code></a> to both in a paragraph, a button or a label.`,
    ),
    `Breaking: <code>--_anchor-tx</code> and <code>--_anchor-ty</code> are <code>--_shift-x</code> and <code>--_shift-y</code> (<a href="#under-the-hood">Under the hood</a>).`,
    {
      ...slots(
        `Breaking: the floating content is <a href="#api"><code>.ui-floating</code></a> instead of <code>.ui-anchor-floating</code>.`,
      ),
      html: `Breaking: the floating content is <a href="#api"><code>.ui-floating</code></a> instead of <code>.ui-anchor-floating</code>.`,
    },
    slots(
      `Breaking: <code>trigger</code> is gone. A <a href="#hover-trigger">hover card</a> is an <code>AnchorContent</code> with <code>popover="hint"</code>, and one without <code>popover</code> always shows, like <code>trigger="always"</code>.`,
    ),
    slots(
      `Breaking: <a href="#api"><code>AnchorContent</code></a> replaces the <code>anchored</code> slot.`,
    ),
    slots(
      `Breaking: <a href="#hover-trigger">hover cards</a> no longer wrap the trigger in a <code>&lt;span interestfor&gt;</code>. Give <code>AnchorContent</code> an <code>id</code> and put <code>interestfor</code> on the trigger.`,
    ),
    slots(
      `Breaking: <code>alignment</code> is <a href="#always-visible"><code>positionArea</code></a>.`,
    ),
    components(
      `An <code>AnchorContent</code> with <code>popover</code> and without an <code>id</code> warns in development, since its trigger points at it with <code>interestfor</code> (<a href="#hover-trigger">Hover trigger</a>).`,
    ),
  ],
  avatar: [
    `In Chromium, <a href="#letter">initials</a> too wide for the avatar, such as three wide letters, shrink to fit inside it.`,
    `Themes can set <a href="#api"><code>--ui-avatar-size</code></a> for the default size, as the shadcn theme does.`,
    `Themes can set <a href="#api"><code>--ui-avatar-bg-color</code></a>, <code>--ui-avatar-text-color</code> and <code>--ui-avatar-border-color</code> for a ring, and the x-small, small and large sizes and the letter sizes, as the brutalist theme does.`,
    routed(
      (link, typed) =>
        `A link avatar takes <a href="#api"><code>as</code></a>: the link component of your router, such as ${link}, which gets the <code>href</code>.${typed} With <code>disabled</code> it renders a plain disabled link.`,
    ),
    `<a href="#variants"><code>variant</code></a> takes <code>tonal</code> for the primary tint and <code>outlined</code> for the border color with no fill.`,
    components(
      `A link avatar takes <a href="#disabled"><code>disabled</code></a>: it drops its <code>href</code> and gets <code>role="link"</code> and <code>aria-disabled="true"</code>.`,
    ),
    `<a href="#letter">Initials</a> read the type tokens: <code>--ui-font-size-caption</code>, <code>--ui-font-size-small</code>, <code>--ui-font-size-body</code> and <code>--ui-font-size-large</code> by <a href="#sizes">size</a>, so a table or list around an avatar doesn't change them.`,
    `A badge on a <a href="#grouped">grouped</a> avatar sits on its start side, the part the next avatar doesn't cover, with the same ring as the avatars.`,
    components(
      `<a href="#grouped"><code>AvatarGroup</code></a> requires <code>aria-label</code> or <code>aria-labelledby</code> in its types.`,
    ),
    {
      ...slots(
        `Breaking: <a href="#letter"><code>label</code></a> replaces <code>alt</code> and names the avatar: the <code>alt</code> of the image, or visually hidden text next to the letters or icon, which assistive technology now skips. A link or button avatar needs it, or <code>aria-label</code>.`,
      ),
      react: `<a href="#letter"><code>label</code></a> names the avatar: the <code>alt</code> of the image, or visually hidden text next to the letters or icon. A link or button avatar needs it, or <code>aria-label</code>.`,
      solid: `<a href="#letter"><code>label</code></a> names the avatar: the <code>alt</code> of the image, or visually hidden text next to the letters or icon. A link or button avatar needs it, or <code>aria-label</code>.`,
      svelte: `<a href="#letter"><code>label</code></a> names the avatar: the <code>alt</code> of the image, or visually hidden text next to the letters or icon. A link or button avatar needs it, or <code>aria-label</code>.`,
    },
    slots(
      `Breaking: <code>as="button"</code> renders <code>type="button"</code> by default. Pass <a href="#api"><code>type="submit"</code></a> for submit buttons.`,
    ),
    {
      default: `<a href="#sizes">Sizes</a> with <code>size="x-small"</code>, <code>size="small"</code> and <code>size="large"</code>.`,
      html: `<a href="#sizes">Sizes</a> with <code>.ui-x-small</code>, <code>.ui-small</code> and <code>.ui-large</code>.`,
    },
    `Breaking: <code>--_color</code> is <code>--_text-color</code> and <code>--_width</code> is <code>--_size</code> (<a href="#under-the-hood">Under the hood</a>).`,
    {
      vue: `<code>command</code>, <code>commandfor</code> and <code>interestfor</code> pass through as attributes instead of props (<a href="#api">API</a>).`,
    },
    {
      ...slots(
        `Breaking: a button avatar needs <code>as="button"</code>, and <code>disabled</code> goes only with it or with <code>href</code> (<a href="#api">types</a>).`,
      ),
      react: `A button avatar needs <code>as="button"</code>, and <code>disabled</code> goes only with it or with <code>href</code> (<a href="#api">types</a>).`,
      solid: `A button avatar needs <code>as="button"</code>, and <code>disabled</code> goes only with it or with <code>href</code> (<a href="#api">types</a>).`,
      svelte: `A button avatar needs <code>as="button"</code>, and <code>disabled</code> goes only with it or with <code>href</code> (<a href="#api">types</a>).`,
    },
    {
      ...slots(
        `Breaking: <a href="#grouped"><code>AvatarGroup</code></a> groups avatars and replaces the <code>isGroup</code> prop.`,
      ),
      react: `<a href="#grouped"><code>AvatarGroup</code></a> groups avatars.`,
      solid: `<a href="#grouped"><code>AvatarGroup</code></a> groups avatars.`,
      svelte: `<a href="#grouped"><code>AvatarGroup</code></a> groups avatars.`,
    },
    `Rounded avatars never get rounder than <a href="#api"><code>--ui-radius</code></a>, so <code>0</code> squares them.`,
    `Without <code>corner-shape</code>, a squircle is a rounded square with corners at 27% of its size, from the compat layer (<a href="#browser-support">Browser support</a>).`,
    `The ring around <a href="#grouped">grouped</a> avatars reads <code>--ui-border-width-large</code>.`,
    components(
      `<a href="#sizes">Sizes</a> name the default: <code>size="medium"</code>.`,
    ),
    slots(
      `Breaking: <code>variant</code> is <a href="#shapes"><code>shape</code></a>, with <code>circle</code> as the default.`,
    ),
    `<a href="#grouped">Grouped</a> avatars overlap by <code>--ui-space-2</code>, so the initials stay whole.`,
    `Text on a <a href="#letter">letter</a> avatar reads <code>--ui-on-primary</code>.`,
    `<a href="#sizes">Sizes</a> follow <code>--ui-control-size</code> and its <code>-x-small</code>, <code>-small</code> and <code>-large</code> steps, which buttons share by default.`,
  ],
  badge: [
    `Themes can set <a href="#api"><code>--ui-badge-bg-color</code></a>, <code>--ui-badge-text-color</code>, <code>--ui-badge-size</code>, <code>--ui-badge-font-size</code>, <code>--ui-badge-dot-size</code> and <code>--ui-badge-border-width</code>, as the material theme does.`,
    `<a href="#colors"><code>accent</code></a> fills a badge with the current palette, so a <code>.ui-scope</code> with <code>--ui-palette-hue</code> gives it any color.`,
    `Breaking: <code>--_anchor-tx</code> and <code>--_anchor-ty</code> are no longer overrides: the corner classes set <code>--_sign-x</code> and <code>--_sign-y</code> (<a href="#under-the-hood">Under the hood</a>).`,
    {
      ...slots(
        `Breaking: <code>Badge</code> no longer renders <code>.ui-anchor</code>. Style <a href="#api"><code>.ui-badge</code></a> instead.`,
      ),
      html: `Breaking: <code>.ui-anchor</code> is no longer needed on <a href="#api"><code>.ui-badge</code></a>, which <code>badge.css</code> positions without <code>anchor.css</code>.`,
    },
    `<a href="#colors">Severity</a> text reads <code>--ui-on-fill</code> instead of fixed grays.`,
    `Badges on round avatars sit on the avatar's edge (<a href="#corners">Corners</a>), and in an avatar group on the start side.`,
    {
      default: `<a href="#indicator">Indicator</a> text for screen readers with <code>hideLabel</code>: one translated <code>label</code>, and the short visible text in <code>indicator</code>.`,
      html: `<a href="#indicator">Indicator</a> text for screen readers with <code>.ui-sr-only</code>, next to the visible text with <code>aria-hidden="true"</code>.`,
    },
    {
      ...slots(
        `Breaking: the indicator is <a href="#indicator"><code>.ui-indicator</code></a> instead of <code>.ui-badge-indicator</code>, inside <code>.ui-floating</code> instead of <code>.ui-anchor-floating</code>.`,
      ),
      html: `Breaking: the indicator is <a href="#indicator"><code>.ui-indicator</code></a> instead of <code>.ui-badge-indicator</code>, inside <code>.ui-floating</code> instead of <code>.ui-anchor-floating</code>.`,
    },
    slots(
      `Breaking: <a href="#indicator"><code>label</code></a> is a string, and <code>dot</code> requires it.`,
    ),
    components(
      `<a href="#corners"><code>corner</code></a> takes <code>"start-end"</code>, the default corner.`,
    ),
    `Breaking: <code>--_badge-inset</code> is <code>--_inset</code>, one length that the badge turns into <code>--_inset-block</code> and <code>--_inset-inline</code> (<a href="#under-the-hood">Under the hood</a>).`,
    `Breaking: <code>--_size</code> is <code>--_indicator-size</code>, the height and minimum width of the indicator (<a href="#under-the-hood">Under the hood</a>).`,
    `<code>--_duration</code> and <code>--_ease</code> set the transition duration and easing (<a href="#under-the-hood">Under the hood</a>).`,
    `The indicator border reads <a href="#api"><code>--ui-border-width-large</code></a>.`,
    `<a href="#colors">Warning</a> badges read <code>--ui-on-warning</code>, the text color on a warning fill.`,
    `The indicator has a <a href="#colors">ring in the page background color</a>, so it stands out on a filled avatar or button. Set <code>--_border-color</code> on another surface.`,
    `<a href="#colors">Critical, info, neutral and success</a> fills read <code>--ui-critical-fill</code> and the other intent fills, so their text keeps its contrast.`,
    slots(
      `Breaking: <code>alignment</code> is <a href="#corners"><code>corner</code></a>.`,
    ),
    `Text on a primary <a href="#colors">badge</a> reads <code>--ui-on-primary</code>.`,
  ],
  breadcrumb: [
    `Themes can set <a href="#api"><code>--ui-breadcrumb-font-size</code></a>, <code>--ui-breadcrumb-font-size-small</code> and <code>--ui-breadcrumb-text-color</code>, as the govuk and shadcn themes do.`,
    `New: a <a href="#basics">Breadcrumb</a> shows where the page sits in a hierarchy, and long trails can <a href="#overflow">scroll, shrink</a> or <a href="#overflow-menu">collapse into a menu</a>.`,
  ],
  button: [
    `A <a href="#character">character</a>, such as ✕, in an <code>aria-hidden</code> element makes a square button when the button has an <code>aria-label</code>.`,
    routed(
      (link, typed) =>
        `A link button takes <a href="#api"><code>as</code></a>: the link component of your router, such as ${link}, which gets the <code>href</code>.${typed} With <code>disabled</code> it renders a plain disabled link.`,
    ),
    `Themes can set <a href="#api"><code>--ui-button-hover</code></a> to <code>layer</code> for state-layer hover and pressed states, to <code>shade-all</code> to shade tonal buttons like filled ones, or to <code>none</code> to keep the fill and let the movement show the hover, and <code>--ui-button-padding-inline</code> with its <code>-x-small</code>, <code>-small</code> and <code>-large</code> variants for the horizontal padding per size.`,
    `Themes can set <a href="#api"><code>--ui-button-active-translate</code></a> and <code>--ui-button-active-shadow</code> to keep a pressed button moved into its shadow, as the brutalist theme does.`,
    `Themes can set <a href="#disabled"><code>--ui-control-disabled: fade</code></a> to fade disabled buttons of every variant and keep their colors, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-button-accent-filled</code></a> and <code>--ui-button-on-accent-filled</code> to give filled buttons a color of their own.`,
    `Themes can set <a href="#api"><code>--ui-button-outlined-bg-color</code></a> for the fill of outlined buttons, and <code>--ui-button-selected-bg-color</code> and <code>--ui-button-selected-text-color</code> for their current page, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-button-edge: shade</code></a> for a bottom edge in each button's own fill, as the govuk theme does, and <code>--ui-button-text-padding-inline</code> and <code>--ui-button-icon-padding-inline</code> for the padding of text buttons and beside an icon, as the material and brutalist themes do.`,
    `Themes can set <a href="#api"><code>--ui-font-size-control-large</code></a>, <code>--ui-font-size-control-small</code> and <code>--ui-font-size-control-x-small</code> for large, small and x-small buttons, <code>--ui-control-radius</code>, <code>--ui-control-radius-x-small</code>, <code>--ui-control-radius-small</code> and <code>--ui-control-radius-large</code> for their corners, and <code>--ui-control-bg-color</code> and <code>--ui-control-icon-size</code> for the fill and icons of every control at once, as the bootstrap, brutalist, material and shadcn themes do.`,
    `Themes can set <a href="#api"><code>--ui-button-focus: highlight</code></a> to fill a focused button with the focus color instead of drawing the ring, like GOV.UK.`,
    `Breaking: <code>--_border-radius</code> is <code>--_radius</code> and <code>--_min-height</code> is <code>--_size</code> (<a href="#under-the-hood">Under the hood</a>).`,
    `The <a href="#file-upload">file input</a> takes <code>--ui-field-shadow</code> and <code>--ui-radius-small</code> like other fields.`,
    `Primary tonal buttons read <a href="#api"><code>--ui-primary-tonal</code></a> and <code>--ui-on-primary-tonal</code> when a theme sets them.`,
    {
      default: `<a href="#icon-only">Icon-only</a> buttons need no extra class, and <code>round</code> makes them round.`,
      html: `<a href="#icon-only">Icon-only</a> buttons need no extra class, and <code>.ui-round</code> makes them round.`,
    },
    {
      ...slots(
        `Breaking: replaces <code>IconButton</code>. An <a href="#icon-only">icon-only</a> button is a <code>Button</code> with just an <code>svg</code>.`,
      ),
      html: `Breaking: <code>.ui-icon-button</code> and <code>icon-button.css</code> are gone. An <a href="#icon-only">icon-only</a> button is a <code>.ui-button</code> with just an <code>svg</code>.`,
    },
    `Breaking: icon styles only apply to a direct child <code>svg</code>. Wrap the label in a <code>&lt;span class="ui-text"&gt;</code> next to an icon to <a href="#buttons-with-icon-and-label">tighten the padding</a>, or the button renders as icon-only.`,
    {
      html: `Breaking: <code>.ui-icon-only</code> is removed. A button whose only child is an <code>svg</code> is <a href="#icon-only">square</a>.`,
    },
    `Links with <code>aria-disabled="true"</code> <a href="#disabled">look and act disabled</a>.`,
    `A button with <code>commandfor</code> or <code>popovertarget</code> keeps its <a href="#variants">pressed colors</a> while the popover right after it is open. A tooltip doesn't count.`,
    slots(
      `Breaking: no <code>.ui-disabled</code> on a <a href="#disabled">disabled</a> button. Style <code>:disabled</code> or <code>[aria-disabled="true"]</code>.`,
    ),
    `<a href="#colors">Primary and critical</a> colors pass contrast in light and dark mode.`,
    slots(
      `Breaking: buttons render <code>type="button"</code> by default. Pass <a href="#api"><code>type="submit"</code></a> for submit buttons.`,
    ),
    {
      react: `<a href="#icon-only">Icon-only</a> buttons need <code>aria-label</code> or <code>aria-labelledby</code> when there are no <code>children</code> (types only).`,

      solid: `<a href="#icon-only">Icon-only</a> buttons need <code>aria-label</code> or <code>aria-labelledby</code> when there are no <code>children</code> (types only).`,
      svelte: `<a href="#icon-only">Icon-only</a> buttons need <code>aria-label</code> or <code>aria-labelledby</code> when there are no <code>children</code> (types only).`,
    },
    {
      ...slots(
        `Breaking: a button takes link attributes only with <code>href</code> (<a href="#api">types</a>).`,
      ),
      react: `A button takes link attributes only with <code>href</code> (<a href="#api">types</a>).`,
      solid: `A button takes link attributes only with <code>href</code> (<a href="#api">types</a>).`,
      svelte: `A button takes link attributes only with <code>href</code> (<a href="#api">types</a>).`,
    },
    `Breaking: <code>--_color</code>, <code>--_color-contrast</code> and <code>--_color-tonal</code> are <code>--_accent</code>, <code>--_on-accent</code> and <code>--_accent-tonal</code> (<a href="#under-the-hood">Under the hood</a>).`,
    `Breaking: <code>--_default-hover-bg-color</code> and <code>--_default-active-bg-color</code> are <a href="#component-properties"><code>--_transparent-hover-bg-color</code></a> and <code>--_transparent-active-bg-color</code>, after the <code>transparent</code> variant.`,
    `Breaking: <a href="#disabled">disabled links</a> have no <code>href</code>, so they can't be focused or followed.`,
    `<code>--_duration</code> and <code>--_ease</code> set the transition duration and easing, and <code>--_shape-duration</code> that of the corners (<a href="#under-the-hood">Under the hood</a>).`,
    `Corners follow <code>--ui-radius</code>, and <a href="#api"><code>--ui-button-radius</code></a> overrides it when a theme sets it, so one token squares or rounds every component.`,
    `Themes set the color of <a href="#colors">default buttons</a> with <a href="#api"><code>--ui-button-accent</code></a> and <code>--ui-button-on-accent</code>, or of every control at once with <code>--ui-control-accent</code> and <code>--ui-control-on-accent</code>, the border with <code>--ui-control-border-color</code> (outlined) and <code>--ui-control-border-color-filled</code> (filled and tonal), the font weight with <code>--ui-button-font-weight</code>, the shadow with <code>--ui-shadow-control</code>, the hover shadow and offset with <code>--ui-button-hover-shadow</code> and <code>--ui-button-hover-translate</code>, and the font size with <code>--ui-font-size-control</code>. In dark mode the text stays at least as light as <code>--ui-control-accent-min-lightness-dark</code>, like the intent text tokens.`,
    `<a href="#colors">Primary</a> outlined and text buttons read <code>--ui-primary-text</code>, the same readable primary as links, and critical ones <code>--ui-critical-text</code>.`,
    `<a href="#colors">Critical</a> fills and their hover and pressed shades start from <code>--ui-critical-fill</code>, and the border keeps <code>--ui-critical</code>.`,
    components(
      `<a href="#sizes">Sizes</a> and <a href="#variants">variants</a> name their defaults: <code>size="medium"</code> and <code>variant="transparent"</code>.`,
    ),
    `<a href="#keyboard">Keyboard hints</a> use <code>--ui-line-height-tight</code> (1.25), shared with card captions and tooltips.`,
    `Borders read <a href="#api"><code>--ui-border-width</code></a> instead of <code>--border-size-1</code>.`,
    `Themes can shrink a button while it's pressed with <a href="#api"><code>--ui-state-active-scale</code></a>, eased by <code>--ui-ease-move</code>. Buttons in a group never scale.`,
    `Corners transition over <a href="#api"><code>--ui-duration-shape</code></a> with <code>--ui-ease-shape</code> when a theme sets them, else over <code>--ui-duration</code> with the button's easing.`,
    `Buttons only show <a href="#variants">hover styles</a> on devices that can hover, so they no longer stick after a tap.`,
  ],
  callout: [
    components(
      `A <a href="#icon"><code>CalloutIcon</code></a> outside a callout renders no icon and warns in development.`,
    ),
    `<a href="#accent">Accent</a> paints a callout in the current palette, with no meaning and no icon, so a <code>.ui-scope</code> with <code>--ui-palette-hue</code> gives it any color.`,
    slots(
      `Breaking: the root is a <a href="#accessibility"><code>&lt;div&gt;</code></a> instead of an <code>&lt;article&gt;</code>, with no <code>role="note"</code>, so screen readers read the callout as part of the content around it. Add <code>role="note"</code> to keep the old announcement, and select <code>.ui-callout</code> where a selector matched the <code>article</code>.`,
    ),
    `Breaking: <code>--_border-radius</code> is <code>--_radius</code>, <code>--_outlined-icon-color</code> and <code>--_link-hover-color</code> are <code>--_outlined-icon-text-color</code> and <code>--_link-hover-text-color</code>, and <code>--_icon-color</code> is no longer an override: the severity classes and <code>.ui-outlined</code> set <code>--_icon-text-color</code> (<a href="#under-the-hood">Under the hood</a>).`,
    `Severity fills, borders, icons and text read the <a href="#api"><code>--ui-palette-*</code></a> shades, so a theme restyles every severity at once.`,
    `Tonal <a href="#severities">severity callouts</a> have a visible fill in light mode.`,
    `<a href="#severities">Severity callouts</a> take their palette from <code>--ui-critical</code>, <code>--ui-info</code>, <code>--ui-neutral</code>, <code>--ui-success</code> and <code>--ui-warning</code>, so a theme recolors each with one token.`,
    slots(
      `Breaking: <a href="#icon"><code>CalloutIcon</code></a> and <a href="#variants"><code>CalloutContent</code></a> replace the automatic icon, the content wrapper and the slots. Write the title as a plain heading in <code>CalloutContent</code> instead of the <code>title</code> slot.`,
    ),
    components(
      `<a href="#icon"><code>CalloutIcon</code></a> has a <code>success</code> icon, like <code>info</code>, <code>warning</code> and <code>critical</code>.`,
    ),
    `Breaking: <code>--_outlined-color</code> is <code>--_outlined-text-color</code> and <code>--_surface-bg</code> is <code>--_surface-bg-color</code>. <code>--_color</code> is no longer an override: recolor a severity through its intent token, such as <code>--ui-info</code>, or set <code>--_outlined-text-color</code> (<a href="#under-the-hood">Under the hood</a>).`,
    `<a href="#variants">Callouts</a> read <a href="#api"><code>--ui-shadow-surface</code></a>, and tonal callouts without a severity <code>--ui-border-color-raised</code>, when a theme sets them.`,
    `Borders read <a href="#api"><code>--ui-border-width</code></a> instead of a hardcoded <code>1px</code>.`,
    `<a href="#severities">Links</a> in a callout only show hover styles on devices that can hover, so they no longer stick after a tap.`,
    `Links in a <a href="#variants">callout</a> fade to their hover and focus color.`,
    {
      ...components(
        `<a href="#actions"><code>CalloutActions</code></a> puts a row of buttons under the content, and a <a href="#dismissible">close button</a> sits at the end of the first row.`,
      ),
      html: `<a href="#actions"><code>.ui-actions</code></a> puts a row of buttons under the content, and a <a href="#dismissible">close button</a> sits at the end of the first row.`,
    },
    `<a href="#severities">Links</a> in a callout turn <code>--ui-primary-text</code> on hover and focus, the primary that keeps 4.5:1 on every surface.`,
    {
      ...components(
        `<a href="#filled"><code>variant="filled"</code></a> fills the callout with the color of its severity, or of the current palette, under white text.`,
      ),
      html: `<a href="#filled"><code>.ui-filled</code></a> fills the callout with the color of its severity, or of the current palette, under white text.`,
    },
    `Themes can set <a href="#api"><code>--ui-callout-bg-color</code></a>, <code>--ui-callout-padding</code> (or <code>--ui-callout-padding-block</code> and <code>--ui-callout-padding-inline</code>), <code>--ui-callout-gap</code>, <code>--ui-callout-content-gap</code>, <code>--ui-callout-icon-size</code> and <code>--ui-callout-title-font-size</code>, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-callout-font-size</code></a>, <code>--ui-callout-title-font-weight</code>, <code>--ui-description-text-color</code> for the text under the title, <code>--ui-callout-border-width</code> and <code>--ui-callout-radius</code>, as the bootstrap, govuk and shadcn themes do.`,
    {
      astro: `<a href="#dismissible"><code>closeButton</code></a> adds a close button that hides the callout, moves focus out of it and fires a cancelable <code>dismiss</code> event first. The <code>close-icon</code> slot replaces its icon.`,
      html: `<a href="#dismissible"><code>&lt;opui-callout&gt;</code></a> hides itself on <code>command="--dismiss"</code>, moves focus out of it and fires a cancelable <code>dismiss</code> event first. Import <code>opui-css/elements/callout.js</code>.`,
      react: `<a href="#dismissible"><code>closeButton</code></a> adds a close button that hides the callout and moves focus out of it. <code>onDismiss</code> runs first and can keep it with <code>preventDefault()</code>, and <code>closeIcon</code> replaces its icon.`,
      solid: `<a href="#dismissible"><code>closeButton</code></a> adds a close button that hides the callout and moves focus out of it. <code>onDismiss</code> runs first and can keep it with <code>preventDefault()</code>, and <code>closeIcon</code> replaces its icon.`,
      svelte: `<a href="#dismissible"><code>closeButton</code></a> adds a close button that hides the callout and moves focus out of it. <code>ondismiss</code> runs first and can keep it with <code>preventDefault()</code>, and the <code>closeIcon</code> snippet replaces its icon.`,
      vue: `<a href="#dismissible"><code>closeButton</code></a> adds a close button that hides the callout and moves focus out of it. <code>@dismiss</code> runs first and can keep it with <code>preventDefault()</code>, and the <code>close-icon</code> slot replaces its icon.`,
    },
  ],
  card: [
    `<a href="#density"><code>density</code></a> takes <code>spacious</code> for a card that stands alone, such as a sign-in form, and <code>dense</code> for a small stat.`,
    `Themes can set <a href="#api"><code>--ui-card-padding</code></a>.`,
    `Themes can set <a href="#api"><code>--ui-card-gap</code></a>, <code>--ui-card-header-gap</code>, <code>--ui-card-title-font-size</code>, <code>--ui-card-description-font-size</code> and <code>--ui-card-actions-padding-block</code>, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-card-border-width</code></a> to border cards without a variant and <code>--ui-card-border-color</code> to color them and outlined cards, as the bootstrap theme does, and <code>--ui-description-text-color</code> for the paragraph under a title, as the shadcn theme does.`,
    {
      ...components(
        `<a href="#header"><code>CardHeader</code></a> renders <code>hgroup.ui-header</code>.`,
      ),
      html: `The <a href="#header">header</a> takes <code>.ui-header</code> on its <code>hgroup</code>, like the <code>Drawer</code> header.`,
    },
    slots(
      `Breaking: <a href="#api"><code>CardHeader</code>, <code>CardContent</code> and <code>CardActions</code></a> replace the slots, and <code>align</code> on <code>CardActions</code> replaces <code>actionsAlign</code>.`,
    ),
    `Add <code>.ui-card-link</code> to a link or a button to make the <a href="#clickable">whole card clickable</a>.`,
    `<a href="#variants">Tonal and elevated</a> cards have a border in the page background color, so they stay visible on tonal surfaces.`,
    `<a href="#actions">Actions</a> stick to the bottom of stretched cards and wrap when they don't fit.`,
    {
      ...components(
        `<a href="#variants"><code>CardContent</code></a> is a stack with <code>--ui-space-4</code> between its children and no block margins, so a body with several elements needs no CSS. Content with inline children keeps the normal flow.`,
      ),
      html: `<a href="#variants"><code>.ui-content</code></a> is a stack with <code>--ui-space-4</code> between its children and no block margins, so a body with several elements needs no CSS. Content with inline children keeps the normal flow.`,
    },
    {
      ...slots(
        `Breaking: <a href="#actions-alignment">actions</a> sit at the end by default. Set <code>align="start"</code> on <code>CardActions</code> to line them up with the content.`,
      ),
      html: `Breaking: <a href="#actions-alignment">actions</a> sit at the end by default. Add <code>.ui-align-start</code> to line them up with the content.`,
      react: `<a href="#actions-alignment">Actions</a> sit at the end by default, and <code>align="start"</code> lines them up with the content.`,
      solid: `<a href="#actions-alignment">Actions</a> sit at the end by default, and <code>align="start"</code> lines them up with the content.`,
      svelte: `<a href="#actions-alignment">Actions</a> sit at the end by default, and <code>align="start"</code> lines them up with the content.`,
    },
    `Breaking: <code>--_bg-surface</code>, <code>--_bg-tonal</code> and <code>--_bg-elevated</code> are <code>--_surface-bg-color</code>, <code>--_tonal-bg-color</code> and <code>--_elevated-bg-color</code>, which also replace <code>--_card-bg-color</code> in each variant. <code>--_card-border-color</code> and the outlined <code>--_border-color</code> are <code>--_outlined-border-color</code>, <code>--_card-shadow</code> and <code>--_shadow-elevated</code> are <code>--_elevated-shadow</code>, and <code>--_card-border-width</code> is no longer an override, the variants set the border width (<a href="#under-the-hood">Under the hood</a>).`,
    `<code>--_duration</code> and <code>--_ease</code> set the duration and easing of the card link border transition and the focus ring animation (<a href="#under-the-hood">Under the hood</a>).`,
    `Elevated cards use <a href="#api"><code>--ui-shadow-elevated</code></a>, and padding and gaps read the <code>--ui-space-*</code> scale.`,
    `Breaking: <code>--_shadow-light</code> and <code>--_shadow-dark</code> are gone. Set <a href="#api"><code>--ui-shadow-elevated</code></a> in your theme, one shadow whose color follows <code>--ui-shadow-source</code> in each scheme, or <a href="#component-properties"><code>--_elevated-shadow</code></a> on the card.`,
    `<a href="#variants">Tonal and outlined</a> cards read <a href="#api"><code>--ui-shadow-surface</code></a>, and tonal and elevated cards <code>--ui-border-color-raised</code>, when a theme sets them.`,
    `Borders inside <a href="#variants">tonal and elevated</a> cards read the translucent <code>--ui-border-color</code> and <code>--ui-field-border-color</code>, so a theme's borders reach inside.`,
    components(
      `<a href="#variants">Variants</a> name the default: <code>variant="plain"</code>.`,
    ),
    {
      ...slots(
        `Breaking: <code>variant="text"</code> is <a href="#variants"><code>variant="transparent"</code></a>.`,
      ),
      html: `Breaking: <code>.ui-text</code> on a card is <a href="#variants"><code>.ui-transparent</code></a>.`,
    },
    `Captions use <a href="#api"><code>--ui-line-height-tight</code></a> (1.25), shared with tooltip text and keyboard hints.`,
    `Borders read <a href="#api"><code>--ui-border-width</code></a> instead of a hardcoded <code>1px</code>.`,
    `<a href="#clickable">Card links</a> only show hover styles on devices that can hover, so they no longer stick after a tap.`,
    `The border of a <a href="#clickable">clickable card</a> fades in on hover.`,
    `<a href="#media">Images and videos</a> run to the edges of the card, at the top, between parts or at the bottom.`,
    {
      default: `A card with an image first <a href="#orientation">puts the image at the start</a> once it is <code>40rem</code> wide. <code>orientation</code> pins it on top or at the start.`,
      html: `A card with an image first <a href="#orientation">puts the image at the start</a> once it is <code>40rem</code> wide. <code>.ui-vertical</code> and <code>.ui-horizontal</code> pin it on top or at the start.`,
    },
    {
      default: `<a href="#colors"><code>color="primary"</code></a> outlines the one card in a row that stands out, like a recommended plan.`,
      html: `<a href="#colors"><code>.ui-primary</code></a> outlines the one card in a row that stands out, like a recommended plan.`,
    },
    {
      ...components(
        `<a href="#header-row"><code>CardHeader as="div"</code></a> with an <code>hgroup</code> inside is a row for an avatar, the heading and buttons.`,
      ),
      html: `A <a href="#header-row"><code>div.ui-header</code></a> with an <code>hgroup</code> inside is a row for an avatar, the heading and buttons.`,
    },
    {
      ...components(
        `<a href="#semantics"><code>as="article"</code></a> or <code>as="section"</code> renders the card as that element, and <code>CardHeader as="header"</code> renders a header row.`,
      ),
      html: `The card classes work on an <a href="#semantics"><code>article</code></a> or a <code>section</code>, and <code>.ui-header</code> on a <code>header</code>.`,
    },
  ],
  carousel: [
    `Themes can set <a href="#api"><code>--ui-carousel-media-radius</code></a> for the corners of images and videos, as the material theme does.`,
    `Themes can set <a href="#api"><code>--ui-carousel-button-size</code></a>, <code>--ui-carousel-button-radius</code> and <code>--ui-carousel-button-icon-size</code> for the scroll buttons, as the brutalist theme does.`,
    `<a href="#whole-photos"><code>--_media-fit: contain</code></a> shows photos whole instead of cropping them to the aspect ratio.`,
    components(
      `<code>Carousel</code> requires <a href="#accessibility"><code>aria-label</code></a> or <code>aria-labelledby</code> in its types.`,
    ),
    `The scroll buttons take <a href="#api"><code>--ui-shadow-overlay</code></a>, so a theme's shadows reach them.`,
    `The scroll buttons read <a href="#api"><code>--ui-control-border-color-filled</code></a> for their border when a theme sets it.`,
    {
      ...components(
        `<a href="#images">Images</a> are cropped with the <code>aspectRatio</code> prop.`,
      ),
      html: `<a href="#images">Images</a> are cropped with <code>--_media-aspect-ratio</code>.`,
    },
    `A <a href="#playground">playground</a> to try the options together.`,
    `New component. A <a href="#basics">scroll snap carousel</a> with buttons and markers generated by CSS.`,
    {
      ...components(
        `<a href="#labels">Labels</a>: <code>previousLabel</code>, <code>nextLabel</code> and <code>markerLabel</code> translate the names of the buttons and markers, with <code>{number}</code> where the item number goes.`,
      ),
      html: `<a href="#labels">Labels</a>: <code>--_marker-label</code> holds the whole marker name, with <code>counter(ui-carousel-item)</code> where the item number goes, so a translation can put it first.`,
    },
    {
      default: `<a href="#persistent-buttons">Persistent buttons</a> with the <code>persistentButtons</code> prop.`,
      html: `<a href="#persistent-buttons">Persistent buttons</a> with <code>.ui-persistent-buttons</code>.`,
    },
    {
      default: `<a href="#vertical">Vertical</a> carousels with <code>orientation="vertical"</code>.`,
      html: `<a href="#vertical">Vertical</a> carousels with <code>.ui-vertical</code>.`,
    },
    {
      default: `<a href="#stretch">Stretch</a> cards to equal height with the <code>stretch</code> prop.`,
      html: `<a href="#stretch">Stretch</a> cards to equal height with <code>.ui-stretch</code>.`,
    },
    `The <a href="#buttons-outside">scroll buttons</a> draw one glyph as the inverse of the button face, so it follows <code>.ui-dark</code>, <code>.ui-light</code> and forced colors in every browser.`,
    `<code>--_duration</code> and <code>--_ease</code> set the transition duration and easing (<a href="#under-the-hood">Under the hood</a>).`,
    `Markers are rings in <code>--ui-text</code>, which keep their contrast in every theme, and the current marker is a larger dot in <a href="#api"><code>--ui-selected-strong</code></a>.`,
    `<a href="#component-properties"><code>--_marker-selected-padding</code></a> and <code>--_marker-border-color</code> style the markers.`,
    `In Chromium the <a href="#keyboard-support">markers</a> are tabs: Tab stops once, on the current marker, and the arrow keys move between them.`,
  ],
  checkbox: [
    `Themes can set <a href="#api"><code>--ui-checkbox-radius</code></a> for the corners of the box, as the bootstrap and shadcn themes do.`,
    `Themes can set <a href="#api"><code>--ui-choice-gap</code></a> for the space between a box and its label and <code>--ui-choice-card-radius</code> for the corners of cards, as the govuk and shadcn themes do.`,
    `<a href="#cards">Cards</a> take <code>--ui-card-padding</code>.`,
    `Themes can set <a href="#basics"><code>--ui-choice-checked: icon</code></a> to fill a checked box and draw <code>--ui-icon-check</code> as its check, so it follows the icon set, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-choice-checked-border-color</code></a> to keep a border on checked boxes, <code>--ui-choice-label-font-weight</code> for the labels, <code>--ui-choice-bg-color</code> for the unchecked box, and <code>--ui-choice-card-selected-bg-color</code> and <code>--ui-choice-card-selected-text-color</code> for checked cards, and <code>--ui-choice-card-padding</code> and <code>--ui-choice-card-shadow</code> for every card, as the brutalist theme does.`,
    {
      default: `<a href="#cards">Cards</a> with the <code>card</code> prop, <code>spread</code> for the input at the end, and <code>variant="tonal"</code> or <code>"elevated"</code>.`,
      html: `<a href="#cards">Cards</a> with <code>.ui-card</code> on the label, plus <code>.ui-spread</code>, <code>.ui-tonal</code> or <code>.ui-elevated</code>.`,
    },
    components(
      `<a href="#api"><code>label</code></a> takes the label text, a shorthand for the default slot.`,
    ),
    {
      ...slots(
        `Breaking: <a href="#label-position"><code>orientation="vertical"</code></a> replaces <code>stack</code>.`,
      ),
      html: `Breaking: <a href="#label-position"><code>.ui-vertical</code></a> replaces <code>.ui-stack</code>.`,
    },
    {
      html: `<code>checkbox.js</code> keeps <code>indeterminate</code> in step when <code>data-indeterminate</code> changes or a checkbox is added, without a call (<a href="#indeterminate">Indeterminate</a>).`,
    },
    `The unchecked border reads <a href="#api"><code>--ui-choice-border-color</code></a> and <code>--ui-choice-border-width</code> when a theme sets them, and <code>--ui-field-border-color</code>, which reaches 3:1 against the page by default, and <code>--ui-field-border-width</code> when it doesn't.`,
    `The checked fill and mark read <a href="#api"><code>--ui-choice-accent</code></a> and <code>--ui-choice-on-accent</code>, or <code>--ui-control-accent</code> and <code>--ui-control-on-accent</code>, when a theme sets them.`,
    `<a href="#label-alignment">Lines up</a> with the first line of the label and centers that line on the control.`,
    `Breaking: <code>--highlight-size</code> is <code>--_ripple-size</code>, <code>--thumb-scale</code> is <code>--_ripple-scale</code> and <code>--_input-size</code> is <code>--_size</code>. <code>--isLTR</code> and <code>--isRTL</code> are gone, the halo centers itself (<a href="#under-the-hood">Under the hood</a>).`,
    `Without a <a href="#hidden-label">visible label</a>, checkboxes center in table cells and lines of text, and stay a 24px click target at every size.`,
    {
      ...slots(
        `Breaking: <code>error</code> only sets <code>aria-invalid="true"</code> on the input. Set <code>error</code> on each checkbox in an invalid <a href="#field-group-validation">group</a>.`,
      ),
      html: `Breaking: mark an invalid checkbox with <code>aria-invalid="true"</code> on the <code>&lt;input&gt;</code> instead of <code>data-invalid</code> on the root, also in a <a href="#field-group-validation">group</a> (<a href="#validation">Validation</a>).`,
    },
    {
      default: `<code>size</code> takes <code>"x-small"</code>. <a href="#sizes">Sizes</a>`,
      html: `Takes <code>.ui-x-small</code>. <a href="#sizes">Sizes</a>`,
    },
    `Breaking: <code>choice.css</code> holds the layout, label, end text, sizes and disabled styles shared with Radio and Switch. Import it with them when you <a href="#installation">install single files</a>, or use <code>components.css</code>.`,
    {
      astro: `A checkbox without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
      react: `A checkbox without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
      solid: `A checkbox without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
      svelte: `A checkbox without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
      vue: `A checkbox without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
    },
    slots(
      `<a href="#end-text"><code>endText</code></a> takes a string, like the <code>end-text</code> slot.`,
    ),
    {
      astro: `Breaking: no <code>type</code> prop in the types (<a href="#api">API</a>).`,
    },
    slots(
      `Breaking: deep type imports from <code>components/Checkbox/types</code> are named <code>Props</code> and <code>Slots</code> (was <code>CheckboxProps</code> and <code>CheckboxSlots</code>). Import <a href="#api"><code>CheckboxProps</code></a> from the framework entry instead.`,
    ),
    `<code>--_duration</code> and <code>--_ease</code> set the transition duration and easing (<a href="#under-the-hood">Under the hood</a>).`,
    `Corners never get rounder than <a href="#api"><code>--ui-radius</code></a>, so <code>0</code> squares them.`,
    slots(
      `Breaking: <code>style</code> goes to the root <code>&lt;label&gt;</code>, like <code>class</code>, so <code>--_</code> properties set through it apply (<a href="#api">API</a>).`,
    ),
    components(
      `<a href="#sizes">Sizes</a> name the default: <code>size="medium"</code>.`,
    ),
    `In dark mode the checked <a href="#basics">mark</a> stays light on a fill darkened to keep 3:1 contrast.`,
    `Borders read <a href="#api"><code>--ui-field-border-width</code></a> instead of a hardcoded <code>1px</code>.`,
    `The root selector is wrapped in <code>:where()</code>, like other components, so your own selectors win (<a href="#under-the-hood">Under the hood</a>).`,
    `The hover <a href="#basics">halo</a> only shows on devices that can hover, so it no longer sticks after a tap.`,
    {
      default: `<a href="#select-all"><code>SelectAll</code></a> makes a <code>data-select-all</code> checkbox check and uncheck the others in a group, and shows it indeterminate when some are checked, with the <code>&lt;opui-select-all&gt;</code> custom element, which the component loads.`,
      html: `<a href="#select-all"><code>&lt;opui-select-all&gt;</code></a> makes a <code>data-select-all</code> checkbox check and uncheck the others in a group, and shows it indeterminate when some are checked. Import <code>opui-css/elements/select-all.js</code>.`,
    },
    {
      vue: `<a href="#checkbox-input"><code>CheckboxInput</code></a> takes <code>class</code>.`,
    },
    {
      vue: `Breaking: <code>Checkbox</code> is generic over the ref <a href="#field-group-binding"><code>v-model</code></a> binds, so a ref of a union binds without a cast, and a <code>value</code> the ref can't hold is a type error. Type a template ref with <code>useTemplateRef()</code> instead of <code>InstanceType</code>.`,
    },
  ],
  chip: [
    `Themes can set <a href="#api"><code>--ui-chip-font-size</code></a>, <code>--ui-chip-font-weight</code>, <code>--ui-chip-gap</code>, <code>--ui-chip-text-color</code> and <code>--ui-chip-border-width</code>, as the govuk, material and shadcn themes do.`,
    `Themes can set <a href="#disabled"><code>--ui-control-disabled: fade</code></a> to fade disabled outlined chips like the others and keep their colors, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-chip-bg-color</code></a>, <code>--ui-chip-outlined-bg-color</code> and <code>--ui-chip-shadow</code> for the fills and shadow, and <code>--ui-chip-padding-inline</code>, <code>--ui-chip-icon-padding-inline</code> and <code>--ui-chip-icon-size</code>, as the brutalist theme does.`,
    `<a href="#accent">Accent</a> paints a chip in the current palette, with no meaning and no dot shape, so a <code>.ui-scope</code> with <code>--ui-palette-hue</code> gives a tag any color.`,
    routed(
      (link, typed) =>
        `A link chip takes <a href="#api"><code>as</code></a>: the link component of your router, such as ${link}, which gets the <code>href</code>.${typed} With <code>disabled</code> it renders a plain disabled link.`,
    ),
    `Themes can set <a href="#api"><code>--ui-chip-radius</code></a> for a corner radius of its own.`,
    slots(
      `Breaking: the default slot is gone. Pass the text as <a href="#api"><code>label</code></a>, or rich content in the <code>label</code> slot.`,
    ),
    `<a href="#variants">Outlined chips</a> take <code>--ui-shadow-control</code> like outlined buttons.`,
    `<a href="#variants">Chips without <code>.ui-outlined</code></a> read <code>--ui-control-border-color-filled</code> for their border, like filled buttons.`,
    `Outlined chips read <a href="#api"><code>--ui-control-border-color</code></a> for their border, like outlined buttons.`,
    {
      default: `<a href="#sizes">Large</a> size with <code>size="large"</code>, and small chips are 28px to match the control sizes.`,
      html: `<a href="#sizes">Large</a> size with <code>.ui-large</code>, and small chips are 28px to match the control sizes.`,
    },
    {
      default: `Long labels truncate with an ellipsis unless the chip is <a href="#sizes"><code>multiline</code></a>.`,
      html: `Long labels truncate with an ellipsis unless the chip is <a href="#sizes"><code>.ui-multiline</code></a>.`,
    },
    `The hover and press ripple is removed. <a href="#button">Button</a> and <a href="#link">link</a> chips change their background on hover instead.`,
    slots(
      `Breaking: <a href="#button"><code>as="button"</code></a> renders <code>type="button"</code> by default.`,
    ),
    {
      default: `<code>size</code> takes <code>"x-small"</code>. <a href="#sizes">Sizes</a>`,
      html: `Takes <code>.ui-x-small</code>. <a href="#sizes">Sizes</a>`,
    },
    {
      default: `<a href="#severities">Severities</a> for statuses with <code>severity</code>, and a shape-coded <a href="#dot"><code>dot</code></a>.`,
      html: `<a href="#severities">Severities</a> for statuses with <code>.ui-success</code>, <code>.ui-warning</code> and more, and a shape-coded <a href="#dot"><code>.ui-dot</code></a>.`,
    },
    `<a href="#disabled">Disabled</a> chips: <code>aria-disabled="true"</code> on a link chip, and <code>.ui-disabled</code> for an inactive static chip.`,
    `Breaking: <code>--_color</code> is no longer an override: the variant, color and disabled classes set <code>--_text-color</code> (<a href="#under-the-hood">Under the hood</a>).`,
    components(
      `<a href="#disabled"><code>disabled</code></a> works on button and link chips. A link chip gets <code>aria-disabled="true"</code>.`,
    ),
    components(
      `<a href="#api"><code>as="span"</code></a> renders a chip that fits inside a <code>&lt;label&gt;</code> or <code>&lt;button&gt;</code>, like a count in a tab.`,
    ),
    {
      ...slots(
        `Breaking: a button chip needs <code>as="button"</code>, and a link chip needs <code>href</code> (<a href="#api">types</a>).`,
      ),
      react: `A button chip needs <code>as="button"</code>, and a link chip needs <code>href</code> (<a href="#api">types</a>).`,
      solid: `A button chip needs <code>as="button"</code>, and a link chip needs <code>href</code> (<a href="#api">types</a>).`,
      svelte: `A button chip needs <code>as="button"</code>, and a link chip needs <code>href</code> (<a href="#api">types</a>).`,
    },
    `Breaking: <a href="#disabled">disabled link chips</a> have no <code>href</code>, so they can't be focused or followed.`,
    `<a href="#button">Button</a> and <a href="#link">link</a> chips hover with <code>--ui-surface-tonal-hover</code>, like filled fields.`,
    {
      default: `<a href="#sizes">Sizes</a> name the default: <code>size="medium"</code>.`,
      html: `The default <a href="#variants">tonal</a> chip needs no <code>.ui-tonal</code>.`,
    },
    slots(
      `Breaking: a tonal <a href="#variants">chip</a> no longer renders <code>.ui-tonal</code>. Target <code>.ui-chip:not(.ui-outlined)</code> in your CSS instead.`,
    ),
    `<a href="#pressed">Pressed</a> button chips (<code>aria-pressed="true"</code>) are filled with <code>--ui-selected</code>, or <code>--ui-primary</code>, like a checked toggle button.`,
    `Borders read <a href="#api"><code>--ui-border-width</code></a> instead of a hardcoded <code>1px</code>.`,
    `Corners are <a href="#api"><code>--ui-radius</code></a> (8px) instead of Open Props <code>--radius-2</code> (5px).`,
    `<a href="#button">Button</a> and <a href="#link">link</a> chips only show hover styles on devices that can hover, so they no longer stick after a tap.`,
    `<a href="#button">Button and link chips</a> fade their hover and <a href="#pressed">pressed</a> colors, like buttons.`,
    `Themes can shrink a button or link chip while it's pressed with <a href="#api"><code>--ui-state-active-scale</code></a>.`,
  ],
  combobox: [
    {
      default: `New component. A <a href="#basics"><code>Combobox</code></a> narrows the suggestions in a list under your <code>&lt;input&gt;</code> as you type, to pick with the arrow keys and Enter, and the input keeps its <code>&lt;datalist&gt;</code> until the <code>&lt;opui-combobox&gt;</code> custom element, which the component loads, runs. Suggestions can write <a href="#values">another value</a> than the one they show.`,
      html: `New component. <a href="#basics"><code>&lt;opui-combobox&gt;</code></a> narrows the suggestions in a list under your <code>&lt;input&gt;</code> as you type, to pick with the arrow keys and Enter, and the input keeps its <code>&lt;datalist&gt;</code> until it runs. Import <code>opui-css/elements/combobox.js</code> for it. Suggestions can write <a href="#values">another value</a> than the one they show.`,
    },
  ],
  "control-group": [
    {
      default: `In Chromium, a <a href="#toolbar">toolbar</a>, a group with <code>role="toolbar"</code>, is one tab stop and the arrow keys move between its controls, through the <code>focusgroup</code> it renders.`,
      html: `A <a href="#toolbar">toolbar</a> with <code>role="toolbar"</code> and <code>focusgroup="toolbar inline"</code> is one tab stop in Chromium, and the arrow keys move between its controls.`,
    },
    {
      ...slots(
        `Breaking: <code>ButtonGroup</code> is <a href="#fields"><code>ControlGroup</code></a>. It joins fields as well as buttons, and wraps onto more rows when it doesn't fit.`,
      ),
      html: `Breaking: <code>.ui-button-group</code> is <a href="#fields"><code>.ui-control-group</code></a>, and <code>button-group.css</code> is <code>control-group.css</code>. It joins fields as well as buttons, and wraps onto more rows when it doesn't fit.`,
    },
    `<a href="#fields">Fields</a>: a text field, select or number field joins the buttons, and a textarea does in a <a href="#vertical-orientation">vertical group</a>. A text field takes the free space, so the group fills the line like a field, and the buttons take the field's corners.`,
    `<a href="#labels">Labels</a> sit above their control, and the controls line up at the bottom.`,
    `Buttons and fields draw their corners from <code>--_start-start-radius</code>, <code>--_start-end-radius</code>, <code>--_end-start-radius</code> and <code>--_end-end-radius</code>, which the group sets where controls meet, and fields take <code>--_radius</code> and <code>--_shadow</code> like buttons. Controls in a group drop their shadows (<a href="#under-the-hood">Under the hood</a>).`,
    `Themes can set <a href="#api"><code>--ui-button-hover</code></a> to <code>layer</code> for state-layer hover and pressed states, to <code>shade-all</code> to shade tonal buttons like filled ones, or to <code>none</code> to keep the fill, <code>--ui-button-padding-inline</code> with its size variants, and <code>--ui-button-accent-filled</code> with <code>--ui-button-on-accent-filled</code> for the filled color.`,
    `Themes can set <a href="#disabled"><code>--ui-control-disabled: fade</code></a> to fade disabled buttons in a group and keep their colors, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-control-group-gap</code></a>, <code>--ui-control-group-inner-radius</code>, <code>--ui-control-group-inner-active-radius</code> and <code>--ui-control-group-button-inline-size</code> to set the buttons of a horizontal group apart, wider and with rounder inner corners that tighten when pressed, like Material's connected button group, as the material theme does.`,
    `Themes can set <a href="#api"><code>--ui-ease-shape</code></a> and <code>--ui-duration-shape</code> for the inner corners of the buttons in a group with a gap as they are pressed, as the material theme does with Material's fast spatial spring over 350ms.`,
    `Breaking: <code>--_border-radius</code>, <code>--_divider-color</code> and <code>--_min-height</code> are gone. Set <code>--_radius</code> on the buttons and fields and <code>--_size</code> on the buttons, and the lines between buttons follow <code>--_divider-accent</code> (<a href="#under-the-hood">Under the hood</a>).`,
    `Every control keeps its own <a href="#accessibility">focus ring</a> in <code>--ui-focus-ring-color</code>, on top of its neighbours, and the edges between buttons stay visible in forced colors.`,
    `Primary tonal groups read <a href="#api"><code>--ui-primary-tonal</code></a> and <code>--ui-on-primary-tonal</code> when a theme sets them.`,
    `<a href="#icons">Icon-only buttons</a> stay square and use Button's icon-only icon size, 60% of the button.`,
    `<a href="#split-button">Split button</a> with a <code>Menu</code>.`,
    `Breaking: <a href="#variants">variants</a> apply to the whole group. A variant on a single button inside a group is no longer supported.`,
    {
      default: `<a href="#sizes">x-small</a> size with <code>size="x-small"</code>, and <code>size</code> sizes the fields with the buttons.`,
      html: `<a href="#sizes">x-small</a> size with <code>.ui-x-small</code>, and the size classes size the fields with the buttons.`,
    },
    `<a href="#sizes">Small</a> groups use the same text size as a small <code>Button</code>.`,
    {
      default: `<a href="#overflow">Wraps</a> when it doesn't fit, onto balanced rows in Chromium, or scrolls with <code>overflow="scroll"</code> or truncates with <code>overflow="shrink"</code>.`,
      html: `<a href="#overflow">Wraps</a> when it doesn't fit, onto balanced rows in Chromium, or scrolls with <code>.ui-overflow-scroll</code> or truncates with <code>.ui-overflow-shrink</code>.`,
    },
    {
      ...slots(
        `Breaking: the group styles its direct child <code>.ui-button</code>s instead of every <code>button</code>. Add <code>.ui-button</code> to a plain <code>&lt;button&gt;</code> in a group (<a href="#variants">Variants</a>).`,
      ),
      html: `Breaking: the group styles its direct child <code>.ui-button</code>s instead of every <code>button</code>. Add <code>.ui-button</code> to a plain <code>&lt;button&gt;</code> in a group (<a href="#variants">Variants</a>).`,
    },
    {
      default: `Button links (<code>href</code>) get the group styles too, see <a href="#variants">Variants</a>.`,
      html: `<code>&lt;a class="ui-button"&gt;</code> links get the group styles too, see <a href="#variants">Variants</a>.`,
    },
    components(
      `<a href="#vertical-orientation"><code>orientation</code></a> takes <code>"horizontal"</code>, the default, like <code>Carousel</code>.`,
    ),
    `Corners follow <code>--ui-radius</code>, and <a href="#api"><code>--ui-button-radius</code></a> and <code>--ui-field-radius</code> override it when a theme sets them, so one token squares or rounds every component.`,
    `Themes set the color of groups without <code>.ui-primary</code> or <code>.ui-critical</code> with <a href="#api"><code>--ui-button-accent</code></a> or <code>--ui-control-accent</code>, the borders of outlined buttons with <code>--ui-control-border-color</code>, the borders of filled and tonal buttons and the lines between buttons in a group that isn't outlined with <code>--ui-control-border-color-filled</code>, and the font weight and size with <code>--ui-button-font-weight</code> and <code>--ui-font-size-control</code>, like buttons. In dark mode the text stays at least as light as <code>--ui-control-accent-min-lightness-dark</code>.`,
    `<a href="#colors">Primary</a> outlined and text buttons read <code>--ui-primary-text</code>, the same readable primary as links.`,
    `<a href="#colors">Critical</a> fills read <code>--ui-critical-fill</code>, like buttons, and with more contrast outlined buttons read <code>--ui-critical-text</code> for their border.`,
    components(
      `<a href="#sizes">Sizes</a> and <a href="#variants">variants</a> name their defaults: <code>size="medium"</code> and <code>variant="transparent"</code>.`,
    ),
    `Borders read <a href="#api"><code>--ui-border-width</code></a> instead of a hardcoded <code>1px</code>.`,
    `<a href="#sizes">Sizes</a> follow <code>--ui-control-size</code> and <code>--ui-button-size-*</code>, like buttons.`,
    `Buttons in a group only show <a href="#variants">hover styles</a> on devices that can hover, so they no longer stick after a tap.`,
  ],
  copy: [
    {
      default: `New component. A <a href="#basics">button that copies</a> a field's value or a text to the clipboard and confirms it with a label next to the button, run by the <code>&lt;opui-copy&gt;</code> custom element, which the component loads.`,
      html: `New component. A <a href="#basics">button that copies</a> a field's value or a text to the clipboard and confirms it with a label next to the button. Import <code>opui-css/elements/copy.js</code> for the <code>&lt;opui-copy&gt;</code> custom element that runs it.`,
    },
  ],
  "description-list": [
    `<a href="#total"><code>total</code></a> on the last item draws a line above it and makes it larger and bold, for an order summary.`,
    {
      astro: `Breaking: import the parts by their flat names, such as <a href="#api"><code>DescriptionListItem</code></a>. The <code>DescriptionList.Item</code> aliases are gone.`,
    },
    slots(
      `Breaking: the part files are <code>DescriptionListDescription.*</code>, <code>DescriptionListItem.*</code> and <code>DescriptionListTerm.*</code>. Update deep <code>opui-css/components/*</code> imports (<a href="#api">API</a>).`,
    ),
    {
      vue: `Breaking: <code>Description</code> is now <a href="#api"><code>DescriptionListDescription</code></a>, like Astro.`,
    },
    {
      default: `<a href="#orientation">Orientation</a>: <code>orientation="horizontal"</code> keeps terms and descriptions side by side at any width, and <code>orientation="vertical"</code> always stacks them, in columns with <code>.ui-layout-grid</code>.`,
      html: `<a href="#orientation">Orientation</a>: <code>.ui-horizontal</code> keeps terms and descriptions side by side at any width, and <code>.ui-vertical</code> always stacks them, in columns with <code>.ui-layout-grid</code>.`,
    },
    {
      ...slots(
        `Breaking: <a href="#leader">items</a> render a plain <code>div</code> without <code>.ui-item</code>.`,
      ),
      html: `Breaking: <a href="#leader">items</a> are plain <code>div</code>s without <code>.ui-item</code>.`,
    },
    {
      ...slots(
        `Breaking: <a href="#leader"><code>leader</code></a> picks the line between a term and its value: replace <code>bordered</code> with <code>leader="solid"</code> and <code>bordered="dotted"</code> with <code>leader="dotted"</code>.`,
      ),
      html: `Breaking: <a href="#leader"><code>.ui-leader-solid</code></a> replaces <code>.ui-bordered</code>, and <code>.ui-leader-dotted</code> replaces <code>.ui-bordered.ui-dotted</code>.`,
    },
    {
      ...slots(
        `Breaking: <code>DescriptionListTerm</code> and <code>DescriptionListDescription</code> no longer render <code>.ui-term</code> and <code>.ui-description</code>. Select <code>dt</code> and <code>dd</code> in your CSS (<a href="#basics">Basics</a>).`,
      ),
      html: `Breaking: <code>.ui-term</code> and <code>.ui-description</code> are gone. The list styles <code>dt</code> and <code>dd</code> by element (<a href="#basics">Basics</a>).`,
    },
    {
      astro: `Breaking: deep type imports from <code>components/DescriptionList/types.astro</code> are named <a href="#api"><code>DescriptionListTermProps</code></a>, <code>DescriptionListDescriptionProps</code> and <code>DescriptionListItemProps</code> (was <code>TermProps</code>, <code>DescriptionProps</code> and <code>ItemProps</code>), like the framework entry.`,
    },
    `Borders read <a href="#api"><code>--ui-border-width</code></a> instead of a hardcoded <code>1px</code>.`,
    `The container query reads <code>inline-size</code>, so the <a href="#orientation">orientation</a> follows the writing mode.`,
  ],
  dialog: [
    components(
      `A <code>DialogTitle</code> outside a dialog and without an <code>id</code> warns in development, since no dialog's <a href="#role-attributes"><code>aria-labelledby</code></a> reaches it.`,
    ),
    components(
      `The generated title id starts with the dialog's <a href="#api"><code>id</code></a>: <code>x-title</code> for <code>id="x"</code>.`,
    ),
    `Themes can set <a href="#api"><code>--ui-card-padding</code></a> for the header, content and footer padding.`,
    {
      html: `Breaking: the <a href="#basics">header</a> is a <code>div.ui-header</code> row instead of an <code>hgroup</code>, like the <code>Drawer</code> header, and <code>.ui-footer</code> replaces <code>.ui-actions</code>. Point <code>aria-labelledby</code> at the title heading.`,
      react: `<a href="#basics"><code>DialogHeader</code>, <code>DialogTitle</code>, <code>DialogContent</code> and <code>DialogFooter</code></a> build the dialog, like the <code>Drawer</code> parts, and <code>DialogTitle</code> names it.`,
      solid: `<a href="#basics"><code>DialogHeader</code>, <code>DialogTitle</code>, <code>DialogContent</code> and <code>DialogFooter</code></a> build the dialog, like the <code>Drawer</code> parts, and <code>DialogTitle</code> names it.`,
      svelte: `<a href="#basics"><code>DialogHeader</code>, <code>DialogTitle</code>, <code>DialogContent</code> and <code>DialogFooter</code></a> build the dialog, like the <code>Drawer</code> parts, and <code>DialogTitle</code> names it.`,
    },
    {
      default: `The <a href="#basics">title</a> is <code>--ui-font-size-h4</code>, like the <code>Drawer</code> title, and <code>--_title-font-size</code> changes it.`,
      html: `The <a href="#basics">title</a> heading is <code>--ui-font-size-h4</code>, like the <code>Drawer</code> title, without <code>.ui-h4</code>. <code>--_title-font-size</code> changes it.`,
    },
    {
      ...components(
        `The <a href="#footer"><code>DialogFooter</code></a> holds buttons, text or anything else, and <code>.ui-actions</code> groups the buttons in it.`,
      ),
      html: `The <a href="#footer">footer</a> holds buttons, text or anything else, and <code>.ui-actions</code> groups the buttons in it.`,
    },
    `A focusable <a href="#long-content">content</a> draws its focus ring inside the dialog, so the dialog edges don't clip it.`,
    `Opens over <a href="#api"><code>--ui-duration-slow</code></a>, the overlay duration.`,
    `Themes can set <a href="#api"><code>--ui-dialog-radius</code></a> for a corner radius of its own.`,
    `Themes can set <a href="#api"><code>--ui-dialog-shadow</code></a> to keep a shadow while the other overlays drop theirs, <code>--ui-dialog-max-inline-size</code>, <code>--ui-dialog-margin-block-start</code> (<code>auto</code> centers the dialog), <code>--ui-dialog-gap</code> and <code>--ui-dialog-footer-gap</code>, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-dialog-padding</code></a>, <code>--ui-dialog-bg-color</code>, the title's <code>--ui-dialog-title-font-size</code> and <code>--ui-dialog-title-font-weight</code>, the content's <code>--ui-dialog-content-font-size</code> and <code>--ui-dialog-content-text-color</code>, <code>--ui-dialog-divider-border-width</code> for lines under the header and above the footer, and <code>--ui-dialog-footer-padding-block</code>, as the bootstrap, material and shadcn themes do.`,
    {
      ...slots(
        `Breaking: <code>Dialog</code> no longer renders <code>.ui-card</code>. Style <a href="#basics"><code>.ui-dialog</code></a> instead.`,
      ),
      html: `Breaking: <code>.ui-card</code> is no longer needed on <a href="#basics"><code>.ui-dialog</code></a>, which <code>card.css</code> styles itself.`,
    },
    `The dialog shadow is <a href="#api"><code>--ui-shadow-overlay</code></a>, like Drawer and Menu.`,
    slots(
      `Breaking: <a href="#api"><code>DialogHeader</code>, <code>DialogTitle</code>, <code>DialogContent</code> and <code>DialogFooter</code></a> replace the slots, and <code>align</code> on <code>DialogFooter</code> replaces <code>actionsAlign</code>. <code>DialogTitle</code> names the dialog.`,
    ),
    `<a href="#long-content">Long content</a> scrolls between a fixed header and footer.`,
    `A subtle scroll shadow shows under the header and above the footer while the <a href="#long-content">content scrolls</a>.`,
    `<a href="#width">Width</a> with <code>--_max-inline-size</code>, keeping the margin on small screens.`,
    components(
      `<a href="#how-to-close"><code>closedby</code></a> is typed in every framework.`,
    ),
    `Breaking: the page scroll lock of <a href="#modal">modal dialogs</a> lives in <code>utils.css</code>. Import it too if you import single files.`,
    `<code>--_duration</code> and <code>--_ease</code> set the transition duration and easing (<a href="#under-the-hood">Under the hood</a>).`,
    `The <a href="#long-content">scroll shadow</a> reads <code>--ui-shadow-scroll</code>, and borders inside the dialog read the translucent <code>--ui-border-color</code> and <code>--ui-field-border-color</code>.`,
    components(
      `<a href="#footer"><code>DialogFooter</code></a> only adds a class for <code>align="start"</code>. The default end alignment renders no <code>.ui-align-end</code>.`,
    ),
    `A <a href="#modal">modal dialog</a> fades and scales in with its backdrop, and fades and scales out again when it closes, over <code>--ui-duration-slow</code>.`,
    components(
      `<code>DialogTitle</code> warns in development when the dialog's generated id replaces its own <code>id</code>. Pass <code>aria-labelledby</code> on the <code>Dialog</code> to keep it (<a href="#api">API</a>).`,
    ),
    `Styles use logical properties only, so the <a href="#basics">layout</a> follows the writing mode. Horizontal left-to-right rendering is unchanged.`,
    {
      ...components(
        `<a href="#close-button"><code>closeButton</code></a> on <code>DialogHeader</code> adds a close button at the end of the title row, named by <code>closeLabel</code>. Outside a <code>Dialog</code>, <code>commandfor</code> names the dialog it closes. The types take both only with <code>closeButton</code>.`,
      ),
      html: `A <a href="#basics">close button</a> after the heading stays on the title row when a paragraph follows it.`,
    },
    `Dialogs have a border in the page background color, or <a href="#api"><code>--ui-border-color-raised</code></a> when a theme sets it, so they stay visible on tonal surfaces.`,
    {
      ...components(
        `<a href="#basics"><code>DialogContent</code></a> is a stack with <code>--ui-space-4</code> between its children and no block margins, like <code>Drawer</code> content, so paragraphs don't touch. Content with inline children keeps the normal flow.`,
      ),
      html: `<a href="#basics"><code>.ui-content</code></a> is a stack with <code>--ui-space-4</code> between its children and no block margins, like <code>Drawer</code> content, so paragraphs don't touch. Content with inline children keeps the normal flow.`,
    },
    `Fields and choice cards in the <a href="#form">content</a> draw their focus ring inside, and checkboxes, radios and switches keep room for theirs, so the edge of the scrolling content doesn't cut it.`,
  ],
  divider: [
    `<a href="#spacing">Spacing</a> comes from <code>--ui-divider-gap</code>, which cards, callouts, dialogs and drawers make tighter.`,
    {
      html: `Breaking: <a href="#variants"><code>.ui-filled</code>, <code>.ui-primary</code> and <code>.ui-tonal</code></a> replace the <code>.ui-border-*</code> classes.`,
    },
    slots(
      `Breaking: <code>variant="primary"</code> is <a href="#variants"><code>color="primary"</code></a>.`,
    ),
    components(
      `<a href="#variants">Variants</a> name the default: <code>variant="outlined"</code>.`,
    ),
    {
      ...slots(
        `<a href="#content">Content</a> in the middle of the line through the default slot, aligned with <code>align</code>.`,
      ),
      default: `<a href="#content">Content</a> in the middle of the line as children, aligned with <code>align</code>.`,
      html: `<a href="#content">Content</a> in the middle of the line in a <code>div.ui-divider</code>, aligned with <code>.ui-align-start</code> or <code>.ui-align-end</code>.`,
    },
    `Borders read <a href="#api"><code>--ui-border-width</code></a> instead of <code>--border-size-1</code>.`,
  ],
  drawer: [
    components(
      `A <code>DrawerTitle</code> outside a drawer and without an <code>id</code> warns in development, since no drawer's <a href="#role-attributes"><code>aria-labelledby</code></a> reaches it.`,
    ),
    {
      default: `<a href="#navigation"><code>closeOnNavigate</code></a> closes a navigation drawer when the page navigates, also with a client router.`,
      html: `<a href="#navigation"><code>data-close-on-navigate</code></a> with <code>opui-css/elements/close-on-navigate.js</code> closes a navigation drawer when the page navigates, also with a client router.`,
    },
    `Breaking: the header, content and footer rules, the backdrop and the closed state live in <code>card.css</code>, shared with Dialog. Import it too when you <a href="#installation">install single files</a>, or a closed drawer stays on the page.`,
    `The <a href="#basics">footer</a> spaces its items and buttons by <code>--ui-space-2</code>, like Dialog.`,
    `Themes can set <a href="#api"><code>--ui-card-padding</code></a> for the header, content and footer padding.`,
    `Themes can set <a href="#api"><code>--ui-drawer-inline-size</code></a>, <code>--ui-drawer-block-size</code>, <code>--ui-drawer-block-side-radius</code>, <code>--ui-drawer-padding</code> and <code>--ui-drawer-divider-border-width</code>, and size the grab handle with <code>--ui-drawer-handle-block-size</code> and <code>--ui-drawer-handle-inline-size</code>, which shows it with every pointer, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-drawer-bg-color</code></a>, <code>--ui-drawer-shadow</code>, <code>--ui-drawer-title-font-size</code>, <code>--ui-drawer-inline-side-radius</code> for the inner corners of a drawer at the side and <code>--ui-drawer-handle-bg-color</code> for the grab handle, as the material and shadcn themes do. Unset, the padding, background, shadow and title size follow the dialog's tokens.`,
    {
      ...slots(
        `Breaking: <code>DrawerHeader</code> renders its <a href="#close-button">close button</a> only with <code>closeButton</code>, like <code>DialogHeader</code>. Add it to keep the button: the types take <code>closeLabel</code> and <code>commandfor</code> only with it.`,
      ),
      react: `<code>DrawerHeader</code> renders a <a href="#close-button">close button</a> with <code>closeButton</code>, named by <code>closeLabel</code>, which the types take only with it.`,
      solid: `<code>DrawerHeader</code> renders a <a href="#close-button">close button</a> with <code>closeButton</code>, named by <code>closeLabel</code>, which the types take only with it.`,
      svelte: `<code>DrawerHeader</code> renders a <a href="#close-button">close button</a> with <code>closeButton</code>, named by <code>closeLabel</code>, which the types take only with it.`,
    },
    {
      ...slots(
        `The <a href="#close-button">close button</a> in <code>DrawerHeader</code> takes your own icon in the <code>close-icon</code> slot.`,
      ),
      react: `The <a href="#close-button">close button</a> in <code>DrawerHeader</code> takes your own icon in the <code>closeIcon</code> prop.`,
      solid: `The <a href="#close-button">close button</a> in <code>DrawerHeader</code> takes your own icon in the <code>closeIcon</code> prop.`,
      svelte: `The <a href="#close-button">close button</a> in <code>DrawerHeader</code> takes your own icon in the <code>closeIcon</code> snippet.`,
    },
    `The edge reads <a href="#api"><code>--ui-border-color-raised</code></a> when a theme sets it, like menus and elevated cards, and <code>--_edge-border-color</code> sets it alone.`,
    `Opens over <a href="#api"><code>--ui-duration-slow</code></a> with <code>--ui-ease-enter</code> and closes with <code>--ui-ease-exit</code>.`,
    `With <code>viewport-fit=cover</code>, each side on a screen edge pads its content clear of a phone's notch and home indicator (<a href="#safe-areas">Safe areas</a>).`,
    `On a touch screen, a drawer at the block start or end <a href="#swipe-to-close">closes with a swipe</a> of its grab handle, its header or an element marked <code>data-drawer-swipe</code> toward the edge.`,
    slots(
      `Breaking: <a href="#basics"><code>DrawerTitle</code> and <code>DrawerContent</code></a> replace the <code>heading</code> prop and the slots. <code>DrawerTitle</code> names the drawer; without it, pass <code>aria-label</code>. The <code>DrawerHeader</code> close button uses <code>command="close"</code>; outside a <code>Drawer</code>, set its <code>commandfor</code>.`,
    ),
    `Several header actions line up at the end, and a subtle scroll shadow shows while the content scrolls (<a href="#basics">Basics</a>).`,
    {
      ...slots(
        `Breaking: the <a href="#basics"><code>DrawerFooter</code></a> content sits at the end on every side, also in an <code>inline-end</code> drawer, and <code>align="start"</code> moves it to the start.`,
      ),
      html: `Breaking: the <a href="#basics"><code>.ui-footer</code></a> content sits at the end on every side, also in an <code>.ui-inline-end</code> drawer, and <code>.ui-align-start</code> moves it to the start.`,
      react: `<a href="#api"><code>DrawerFooter</code></a> takes <code>align</code>, and its content sits at the end on every side.`,
      solid: `<a href="#api"><code>DrawerFooter</code></a> takes <code>align</code>, and its content sits at the end on every side.`,
      svelte: `<a href="#api"><code>DrawerFooter</code></a> takes <code>align</code>, and its content sits at the end on every side.`,
    },
    `<code>.ui-actions</code> groups the buttons in the <a href="#basics">footer</a>, and moves them to the end when other content comes first.`,
    {
      default: `Breaking: the <a href="#basics">title</a> is <code>--ui-font-size-h4</code>, like the <code>Dialog</code> title, instead of <code>--font-size-3</code>, and <code>--_header-font-size</code> is <code>--_title-font-size</code>.`,
      react: `The <a href="#basics">title</a> is <code>--ui-font-size-h4</code>, like the <code>Dialog</code> title, and <code>--_title-font-size</code> changes it.`,
      solid: `The <a href="#basics">title</a> is <code>--ui-font-size-h4</code>, like the <code>Dialog</code> title, and <code>--_title-font-size</code> changes it.`,
      svelte: `The <a href="#basics">title</a> is <code>--ui-font-size-h4</code>, like the <code>Dialog</code> title, and <code>--_title-font-size</code> changes it.`,
    },
    `<a href="#basics">Content</a> is a stack with <code>--ui-space-4</code> between its children, like <code>Dialog</code> content, so paragraphs don't touch. Content with inline children keeps the normal flow, and a focusable content draws its focus ring inside the drawer.`,
    {
      ...slots(
        `Breaking: a modal drawer <a href="#basics">locks page scrolling</a> like a modal dialog, but a <a href="#non-modal">non-modal</a> one no longer does by default. Set <code>scrollLock</code> on it, and pass the <code>id</code> the trigger points at.`,
      ),
      html: `Breaking: a modal drawer <a href="#basics">locks page scrolling</a> like a modal dialog, also without <code>.ui-scroll-lock</code>, which a <a href="#non-modal">non-modal</a> one still needs.`,
    },
    {
      default: `Named by <a href="#accessibility"><code>DrawerTitle</code></a> through <code>aria-labelledby</code>.`,
      html: `Name it with <a href="#accessibility"><code>aria-labelledby</code></a> pointing at the header heading.`,
    },
    `The <a href="#basics">backdrop</a> dims and blurs like <code>Dialog</code>, through <code>--ui-backdrop-bg-color</code> and <code>--ui-backdrop-blur</code>.`,
    `Breaking: <code>--_color</code> is <code>--_text-color</code>, <code>--_transition-duration</code> is <code>--_motion</code> (or <code>--ui-duration-slow</code> in a theme), which <code>--_duration</code> is derived from, and <code>--_transition-timing</code> is no longer an override: the easing follows <code>--ui-ease-enter</code> and <code>--ui-ease-exit</code> (<a href="#under-the-hood">Under the hood</a>).`,
    `The drawer shadow is <a href="#api"><code>--ui-shadow-overlay</code></a>, shared with menus and select pickers. Padding reads the <code>--ui-space-*</code> scale.`,
    `Content padding is <code>--ui-space-4</code>, like the header and the footer (<a href="#basics">Basics</a>).`,
    `The scroll shadow reads <a href="#api"><code>--ui-shadow-scroll</code></a>.`,
    `The panel sits on <a href="#api"><code>--ui-surface-raised</code></a>, like Dialog and Menu.`,
    components(
      `<code>DrawerTitle</code> warns in development when the drawer's generated id replaces its own <code>id</code>. Pass <code>aria-labelledby</code> on the <code>Drawer</code> to keep it (<a href="#api">API</a>).`,
    ),
    {
      ...slots(
        `Breaking: a drawer that opens from the <a href="#basics">inline start</a> no longer renders <code>.ui-inline-start</code>. Target <code>.ui-drawer:not(.ui-block-end, .ui-block-start, .ui-inline-end)</code> in your CSS instead.`,
      ),
      html: `A drawer opens from the <a href="#basics">inline start</a> without <code>.ui-inline-start</code>.`,
    },
    `Styles use logical properties only, so the <a href="#basics">layout</a> follows the writing mode. Horizontal left-to-right rendering is unchanged.`,
    `<a href="#basics">Content</a> scrolls with <code>overflow-inline</code> and <code>overflow-block</code>, so it follows the writing mode. Browsers older than Chrome 135, Firefox 69 and Safari 26 ignore them, and <code>compat.css</code> scrolls it through <code>overflow-y</code> there.`,
    components(
      `A <code>Drawer</code> without an <code>id</code> warns in development, since its trigger and <code>DrawerHeader</code> point at it (<a href="#basics">Basics</a>).`,
    ),
    `Fields and choice cards in the <a href="#form">content</a> draw their focus ring inside, and checkboxes, radios and switches keep room for theirs, so the edge of the scrolling content doesn't cut it.`,
  ],
  field: [
    {
      ...components(
        `New component. A <a href="#basics">Field</a> wraps your own <code>&lt;input&gt;</code>, <code>&lt;select&gt;</code> or <code>&lt;textarea&gt;</code> and replaces <code>TextField</code>, <code>Textarea</code> and <code>Select</code>.`,
      ),
      html: `New page for <a href="#basics"><code>.ui-field</code></a>, the root of every field.`,
    },
    `A <a href="#affix">button</a> in the start or end fits the field, and Tab follows the drawn order.`,
    {
      default: `Breaking: the root is a <code>&lt;div&gt;</code> with a <code>&lt;label for&gt;</code> that alone <a href="#accessibility">names the field</a>. The other parts describe it through <a href="#ids"><code>aria-describedby</code></a>, and a click on them no longer focuses it. Without a <code>label</code>, give the control an <a href="#hidden-label"><code>aria-label</code></a> or <code>aria-labelledby</code>.`,
      html: `Breaking: the root is <code>&lt;div class="ui-field"&gt;</code> and the box <code>.ui-field-container</code>. A <code>&lt;label class="ui-label" for&gt;</code> alone <a href="#accessibility">names the field</a>, and the other parts describe it through <a href="#ids"><code>aria-describedby</code></a>.`,
    },
    `Placeholders and helper text read <a href="#api"><code>--ui-text-subtle</code></a>. Themes can set <code>--ui-field-bg-color</code>, <code>--ui-field-padding-inline</code>, <code>--ui-field-padding-inline-large</code> and <code>--ui-field-placeholder-text-color</code>.`,
    `Themes can set <a href="#api"><code>--ui-field-gap</code></a> for the space around the control, <code>--ui-field-line-height</code> for its text, and <code>--ui-field-accent</code> for the border of a field the pointer focused and the caret, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-field-font-size</code></a> for the text in a field, <code>--ui-field-focus-border-color</code> for the border with the focus ring, <code>--ui-field-padding-inline-small</code>, <code>--ui-field-padding-inline-x-small</code>, <code>--ui-field-start-text-gap</code> and <code>--ui-field-end-text-gap</code> for the space around the helper texts, <code>--ui-field-helper-invalid-font-weight</code>, <code>--ui-field-disabled-bg-color</code> and <code>--ui-field-affix-bg-color</code> for a box behind start and end text, and <code>--ui-font-size-control-large</code>, <code>--ui-font-size-control-x-small</code>, <code>--ui-control-radius-x-small</code>, <code>--ui-control-radius-small</code> and <code>--ui-control-radius-large</code> for the sizes, as the bootstrap, govuk and material themes do.`,
    components(
      `<a href="#hidden-label">Hidden label</a> with <code>hideLabel</code>.`,
    ),
    {
      ...slots(
        `Breaking: the <code>prefix</code> and <code>suffix</code> slots are <a href="#affix"><code>start</code> and <code>end</code></a>, <code>header</code> and <code>footer</code> are <a href="#top-and-bottom"><code>top</code> and <code>bottom</code></a>.`,
      ),
      html: `Breaking: <code>.ui-prefix</code> and <code>.ui-suffix</code> are <a href="#affix"><code>.ui-start</code> and <code>.ui-end</code></a>, <code>.ui-header</code> and <code>.ui-footer</code> are <a href="#top-and-bottom"><code>.ui-top</code> and <code>.ui-bottom</code></a>.`,
    },
    `Font sizes: <a href="#sizes"><code>--ui-font-size-control</code></a>, <code>--ui-font-size-small</code> for small and <code>--ui-font-size-caption</code> for x-small, at least 16px on iPhone and iPad.`,
    `Borders read <a href="#api"><code>--ui-field-border-width</code></a> and <code>--ui-field-border-color</code>, 3:1 against the page. Corners and shadow follow <code>--ui-radius</code> and <code>--ui-shadow-control</code> unless a theme sets <code>--ui-field-radius</code> or <code>--ui-field-shadow</code>.`,
    slots(
      `Breaking: <code>small</code> is <a href="#sizes"><code>size="small"</code></a>, <code>filled</code> is <a href="#variants"><code>variant="filled"</code></a>, <code>description</code> is <a href="#start-text"><code>startText</code></a> and <code>supportingText</code> is <a href="#end-text"><code>endText</code></a>.`,
    ),
    {
      default: `<a href="#sizes">x-small and large</a> sizes with <code>size</code>, and <code>size="medium"</code> for the default.`,
      html: `<a href="#sizes">x-small and large</a> sizes with <code>.ui-x-small</code> and <code>.ui-large</code>.`,
    },
    `<a href="#spread">Spread</a> fields line up at one width and follow the writing mode.`,
    slots(
      `Breaking: attributes that aren't props, <code>style</code> included, go to the root, not your control (<a href="#api">API</a>).`,
    ),
    {
      ...slots(
        `Breaking: mark an invalid field with <a href="#validation"><code>aria-invalid="true"</code></a> on your control, not <code>data-invalid</code> on the root.`,
      ),
      html: `Breaking: mark an invalid field with <a href="#validation"><code>aria-invalid="true"</code></a> on your control, not <code>data-invalid</code> on the root.`,
    },
    `Breaking: <code>--_accent-color</code> is <code>--_accent</code>, <code>--_height</code> is <code>--_size</code>, and <code>--_label-color</code> and <code>--_end-text-color</code> are gone: set <code>--ui-text</code> or <code>--ui-field-helper-text-color</code> (<a href="#api">API</a>).`,
    `<a href="#api"><code>--_duration</code> and <code>--_ease</code></a> set the transitions.`,
    `With more contrast, <a href="#validation">invalid</a> fields keep dark mode's lighter <code>--ui-invalid</code>.`,
    `<a href="#variants">Filled</a> fields fade in <code>--ui-surface-tonal-hover</code> on hover, only on devices that can hover.`,
    {
      default: `A <a href="#drop-zone">drop zone</a> for files with <code>dropZone</code>.`,
      html: `A <a href="#drop-zone">drop zone</a> for files with <code>.ui-drop-zone</code>.`,
    },
    `Fields in a table cell, often with a <a href="#hidden-label">hidden label</a>, are at least <code>12ch</code> wide.`,
    {
      default: `<a href="#auto-fit"><code>autoFit</code></a> sizes any control to its content, from <code>25ch</code>.`,
      html: `<a href="#auto-fit"><code>.ui-auto-fit</code></a> sizes any control to its content, from <code>25ch</code>.`,
    },
  ],
  "file-upload": [
    {
      default: `New component. A <a href="#basics">drop zone</a> that lists the <a href="#files">files</a> your app uploads, with a preview, a progress bar, a message and a remove button for each, and a <a href="#errors">retry button</a> on a failed one. It uploads nothing: start each upload from its <a href="#upload-as-you-pick"><code>add</code> event</a> and pass the state back in <code>items</code>, and say why a file was <a href="#errors">left out</a> from its <code>reject</code> event. Its input keeps the listed files, so a <a href="#form"><code>name</code></a> posts them with a form. Narrower than 28rem it is a <a href="#compact">compact row</a> of previews behind an add tile.`,
      html: `New component. A <a href="#basics">drop zone</a> that lists the <a href="#files">files</a> your app uploads, with a preview, a progress bar, a message and a remove button for each, and a <a href="#errors">retry button</a> on a failed one. Import <code>opui-css/elements/file-upload.js</code> for the <code>&lt;opui-file-upload&gt;</code> custom element, and render the rows from its <a href="#upload-as-you-pick"><code>add</code> and <code>remove</code> events</a>, and say why a file was <a href="#errors">left out</a> from <code>reject</code>. The element keeps the listed files in the input, so a <a href="#form"><code>name</code></a> posts them with a form. Narrower than 28rem it is a <a href="#compact">compact row</a> of previews behind an add tile.`,
    },
  ],
  form: [
    `Themes can set <a href="#api"><code>--ui-field-group-gap</code></a> for the space between the fields of a group, <code>--ui-fieldset-legend-gap</code> for the space under a legend and <code>--ui-field-helper-invalid-font-weight</code> for the end text of an invalid fieldset, as the govuk theme does.`,
    components(
      `A <a href="#without-fieldset"><code>Fieldset</code> rendered as another element</a> names itself from its <code>FieldLegend</code>.`,
    ),
    {
      ...slots(
        `Breaking: <code>FieldSet</code> is <a href="#fieldset"><code>Fieldset</code></a>, and <code>FieldDescription</code> renders <code>.ui-description</code> instead of <code>.ui-field-description</code>.`,
      ),
      html: `Breaking: the <a href="#fieldset">fieldset</a> description is <code>.ui-description</code> instead of <code>.ui-field-description</code>.`,
    },
    {
      ...slots(
        `Breaking: <a href="#field-group"><code>FieldGroup</code></a> no longer sets <code>role="group"</code>. Wrap it in a <code>Fieldset</code> to group and name the fields.`,
      ),
      html: `Drop <code>role="group"</code> from a <a href="#field-group"><code>.ui-field-group</code></a> inside a fieldset, which already groups the fields.`,
    },
    {
      ...slots(
        `Breaking: set <code>error</code> on each field instead of <code>data-invalid</code> on the <code>Fieldset</code> (<a href="#fieldset-invalid">Invalid</a>).`,
      ),
      html: `Breaking: an invalid <code>.ui-fieldset</code> takes <code>aria-invalid="true"</code> on each control instead of <code>data-invalid</code> on the fieldset (<a href="#fieldset-invalid">Invalid</a>).`,
    },
    {
      vue: `<code>Form</code>, <code>Fieldset</code> and <code>FieldLegend</code> type <a href="#without-fieldset"><code>as</code></a> as <code>"div" | "form"</code>, <code>"div" | "fieldset"</code> and <code>"legend" | "p"</code>.`,
    },
    {
      ...slots(
        `Breaking: <a href="#field-group-horizontal"><code>FieldGroup</code></a> <code>direction</code> is <code>orientation</code> (<code>"auto"</code>, the default, <code>"horizontal"</code>, <code>"vertical"</code>), like <code>ControlGroup</code>.`,
      ),
      html: `Breaking: <a href="#field-group-horizontal"><code>.ui-row</code> and <code>.ui-column</code></a> on a field group are <code>.ui-horizontal</code> and <code>.ui-vertical</code>.`,
    },
    slots(
      `Breaking: <a href="#field-group"><code>FieldGroup</code></a> no longer takes <code>name</code>. Set <code>name</code> on each <code>Checkbox</code>, <code>Radio</code> or <code>Switch</code> in the group.`,
    ),
    `A <a href="#field-group-horizontal">horizontal</a> field group lines its fields up at their end and grows a text field, textarea, select or number field to share the row, so a field and its button sit on one line.`,
  ],
  layout: [
    `New: <a href="#column"><code>.ui-layout-column</code></a>, <a href="#row"><code>.ui-layout-row</code></a>, <a href="#grid"><code>.ui-layout-grid</code></a> and <a href="#container"><code>.ui-layout-container</code></a> lay out the space between components.`,
    `<a href="#spread"><code>.ui-spread</code></a> pushes the children of a row to its two ends, for a page header, and <a href="#column-align"><code>.ui-align-center</code> and <code>.ui-align-end</code></a> line up a row or a column.`,
    `<a href="#stretch"><code>.ui-stretch</code></a> stretches the columns of a grid over the row when fewer children than fit, and <a href="#max-columns"><code>--_max-columns</code></a> caps the count.`,
    `<a href="#media"><code>.ui-layout-media</code></a> puts an avatar or an icon next to text that fills the rest and wraps instead of widening the row.`,
    `On a <code>ul</code> or <code>ol</code>, <a href="#lists">a column, a row or a grid</a> drops the list bullets and margins, and a card alone in an <code>li</code> fills its grid cell.`,
    `<a href="#columns"><code>.ui-layout-columns</code></a> is one column that becomes the <code>--_columns</code> tracks at a breakpoint, with a <a href="#sticky"><code>.ui-sticky</code></a> child that stays in view.`,
    `Three named <a href="#breakpoints">container breakpoints</a> to reflow a page at the same widths as the blocks, which <code>.ui-layout-columns</code> picks with <code>.ui-breakpoint-small</code> and <code>.ui-breakpoint-large</code>.`,
    `<a href="#bordered"><code>.ui-bordered</code></a> draws a line in each gap between two children of a column, row, grid or columns, like a bordered list, so a wrapped row gets no stray line.`,
  ],
  list: [
    {
      ...components(
        `A link <a href="#row-actions"><code>ListItem</code></a> takes buttons beside it, in its <code>actions</code> slot and the one before the link.`,
      ),
      html: `A link row takes buttons beside it in <a href="#row-actions"><code>.ui-actions</code></a>.`,
    },
    {
      ...components(
        `<a href="#on-one-item"><code>borderBottom</code></a> draws a border below an item, such as the last one.`,
      ),
      html: `<a href="#on-one-item"><code>.ui-border-bottom</code></a> draws a border below an item, such as the last one.`,
    },
    {
      ...components(
        `A button or label <code>ListItem</code> renders its <a href="#text"><code>label</code> and <code>description</code></a> as two <code>span</code>s, since a button or a label takes only phrasing content.`,
      ),
      html: `A button or label row styles two <code>span</code>s in <a href="#text"><code>.ui-text</code></a> as its label and description, since a button or a label takes only phrasing content.`,
    },
    routed(
      (link, typed) =>
        `A link <a href="#api"><code>ListItem</code></a> takes <code>as</code>: the link component of your router, such as ${link}, which gets the <code>href</code>.${typed} With <code>disabled</code> it renders a plain disabled link.`,
    ),
    `Rows with any <a href="#selected"><code>aria-current</code></a> but <code>false</code> look current, like <code>true</code> on a button, not only <code>page</code>.`,
    `<a href="#flush"><code>flush</code></a> also drops the block padding of the list, for a list in a card.`,
    `Themes can set <a href="#api"><code>--ui-list-item-padding-inline</code></a>. Descriptions read <code>--ui-text-subtle</code>, and <code>--ui-on-selected</code> on a selected row.`,
    components(
      `<a href="#ordered"><code>as="ol"</code></a> renders an ordered list, for a ranking or steps.`,
    ),
    components(
      `A link <a href="#api"><code>ListItem</code></a> takes <code>disabled</code>: it drops its <code>href</code> and gets <code>role="link"</code> and <code>aria-disabled="true"</code>.`,
    ),
    slots(
      `Breaking: <code>ListItem</code> <a href="#text"><code>label</code></a> replaces <code>headline</code>, and the <code>label</code> and <code>description</code> slots replace the <code>text</code> slot.`,
    ),
    {
      ...slots(
        `Breaking: <a href="#flush"><code>flush</code></a> replaces <code>gutterless</code>.`,
      ),
      html: `Breaking: <a href="#flush"><code>.ui-flush</code></a> replaces <code>.ui-gutterless</code>.`,
    },
    {
      html: `Breaking: <a href="#start-items"><code>.ui-start</code></a> and <code>.ui-end</code> are only styled as direct children of a row, or of its <code>a</code>, <code>button</code> or <code>label</code>.`,
    },
    `Selected and current items read <a href="#api"><code>--ui-selected</code></a> and <code>--ui-on-selected</code> when a theme sets them.`,
    `Smaller <a href="#icon">start</a> and end icons.`,
    {
      ...slots(
        `Breaking: <code>divided</code> is removed. Use <a href="#on-every-item"><code>bordered</code></a>.`,
      ),
    },
    `<a href="#dense">Dense</a> rows keep the default inline padding, so they line up with card content.`,
    `<a href="#text">Row text</a> has a line height of <code>--ui-line-height-compact</code> (1.5) instead of 1.6, like checkbox, radio and switch labels.`,
    `Only direct children are styled as rows, so nested lists inside a row stay normal lists (<a href="#under-the-hood">Under the hood</a>).`,
    {
      ...slots(
        `Breaking: <a href="#variants"><code>variant="default"</code></a> is gone, since it wasn't the default look. The default is named <code>filled</code>.`,
      ),
      html: `Breaking: <a href="#variants"><code>.ui-default</code></a> is gone, since it wasn't the default look.`,
    },
    slots(
      `Breaking: <a href="#list-item-api"><code>ListItem</code> <code>as</code></a> only accepts <code>"a"</code> or <code>"button"</code>. A static item leaves it out.`,
    ),
    `Breaking: <code>--_bg-color-hover</code> is <code>--_hover-bg-color</code> (<a href="#under-the-hood">Under the hood</a>).`,
    `A checked <a href="#radio">option</a> uses <code>--ui-state-selected-alpha-accent</code>.`,
    {
      ...slots(
        `Breaking: <code>ListItem</code> <a href="#checkbox"><code>choice</code></a> replaces <code>type</code>, and it can't be combined with <code>as</code> or <code>href</code> (types).`,
      ),
      react: `<code>ListItem</code> <a href="#checkbox"><code>choice</code></a> can't be combined with <code>as</code> or <code>href</code> (types).`,
      solid: `<code>ListItem</code> <a href="#checkbox"><code>choice</code></a> can't be combined with <code>as</code> or <code>href</code> (types).`,
      svelte: `<code>ListItem</code> <a href="#checkbox"><code>choice</code></a> can't be combined with <code>as</code> or <code>href</code> (types).`,
    },
    `Breaking: rows no longer style <code>aria-selected="true"</code> on a link, button, label or list item, where ARIA doesn't allow it. Mark the current row with <a href="#selected"><code>aria-current="page"</code></a>.`,
    `<a href="#selected">Selected and current rows</a> have a bar on their start edge in <code>--ui-selected-strong</code> and a stronger fill than hover, so they don't rely on a tint alone. In a <code>role="listbox"</code> list, the selected option gets a check at the end instead.`,
    {
      ...slots(
        `The <a href="#selected"><code>icon-checked</code></a> slot of <code>ListItem</code> shows your own icon at the end of a selected or current row.`,
      ),
      react: `The <a href="#selected"><code>iconChecked</code></a> prop of <code>ListItem</code> shows your own icon at the end of a selected or current row.`,
      solid: `The <a href="#selected"><code>iconChecked</code></a> prop of <code>ListItem</code> shows your own icon at the end of a selected or current row.`,
      svelte: `The <a href="#selected"><code>iconChecked</code></a> snippet of <code>ListItem</code> shows your own icon at the end of a selected or current row.`,
      html: `A <a href="#selected"><code>.ui-icon-checked</code></a> shows your own icon at the end of a selected or current row.`,
    },
    {
      react: `<a href="#variants">Variants</a> name the default: <code>variant="filled"</code>.`,

      solid: `<a href="#variants">Variants</a> name the default: <code>variant="filled"</code>.`,
      svelte: `<a href="#variants">Variants</a> name the default: <code>variant="filled"</code>.`,
    },
    `Lists are <a href="#variants">rounded</a> with <code>--_radius</code> (<code>--ui-radius</code>) and clip their rows to the corners, except as a direct child of a card.`,
    `<a href="#dense">Dense</a> rows are <code>--ui-control-size-small</code> tall, so they follow <code>--ui-density</code>.`,
    `Borders read <a href="#api"><code>--ui-border-width</code></a> instead of a hardcoded <code>1px</code>.`,
    `<a href="#configurations">Row heights</a> follow <code>--ui-control-size</code> and <code>--ui-control-size-small</code>.`,
    `<a href="#clickable-list-item">Clickable rows</a> only show hover styles on devices that can hover, so they no longer stick after a tap.`,
    `Styles use logical properties only, so the <a href="#basics">layout</a> follows the writing mode. Horizontal left-to-right rendering is unchanged.`,
    `<a href="#selected"><code>--_selected-indicator-bg-color</code></a> and <code>--_selected-indicator-size</code> style the bar on a selected row, and <code>--_start-image-size</code> and <code>--_start-video-size</code> size the <a href="#image">start media</a>.`,
    `<a href="#clickable-list-item">Clickable rows</a> and <a href="#selected">selected rows</a> fade, and a hovered row changes at once and fades back over <code>--ui-duration-fast</code>, so the highlight trails the pointer.`,
    `Themes can set <a href="#api"><code>--ui-list-item-size</code></a>, <code>--ui-list-item-radius</code>, <code>--ui-list-item-gap</code> and the hover fill, text and border of items with the other <code>--ui-list-item-*</code> tokens, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-list-bg-color</code></a>, <code>--ui-list-border-width</code> for a border around the list, <code>--ui-list-padding-block</code>, <code>--ui-list-divider-gap</code> for the space on each side of the lines between items, and <code>--ui-list-item-font-size</code> and <code>--ui-list-item-padding-block</code> for the items, as the bootstrap, material and shadcn themes do.`,
  ],
  menu: [
    {
      default: `Center a menu on its trigger with <a href="#placement"><code>align="center"</code></a>.`,
      html: `Center a menu on its trigger with <a href="#placement"><code>.ui-align-center</code></a>.`,
    },
    routed(
      (link, typed) =>
        `A link item in <a href="#api"><code>items</code></a> takes <code>as</code>: the link component of your router, such as ${link}, which gets the <code>href</code>.${typed} A disabled one renders a plain disabled link.`,
    ),
    {
      default: `An open menu <a href="#basics">closes when the page navigates</a>, also with a client router.`,
      html: `Import <code>opui-css/elements/close-on-navigate.js</code> to <a href="#basics">close an open menu</a> when the page navigates.`,
    },
    {
      default: `A link item, and an item that submits or resets a form, <a href="#basics">closes the menu on click</a>.`,
      html: `Import <code>opui-css/elements/menu.js</code> to <a href="#basics">close the menu</a> on a click on a link, or on a submit or reset button.`,
    },
    {
      default: `Esc in a <a href="#submenu">submenu</a> closes only the submenu and returns focus to its item.`,
      html: `Import <code>opui-css/elements/menu.js</code> to return focus to the item of a <a href="#submenu">submenu</a> when Esc closes it.`,
    },
    {
      default: `In Chromium, the <a href="#keyboard-support">arrow keys</a> move between the items and the menu is one tab stop, through the <code>focusgroup</code> attribute it renders.`,
      html: `Give the <code>&lt;menu&gt;</code> <code>focusgroup="menu"</code>, and in Chromium the <a href="#keyboard-support">arrow keys</a> move between the items and the menu is one tab stop.`,
    },
    `Mark the <a href="#current-item">current item</a> with <code>aria-current</code>, like the language in use. It gets a check at the end.`,
    `A <a href="#pressed-items">pressed item</a> (<code>aria-pressed="true"</code>) gets a check at the end, and a <a href="#long-menus">menu that scrolls</a> shows a shadow at each edge with more beyond it.`,
    {
      ...slots(
        `A <a href="#custom-check">custom check</a>: <code>--ui-icon-check</code> for the check of your icon set, or any icon in the <code>icon-checked</code> slot.`,
      ),
      react: `A <a href="#custom-check">custom check</a>: <code>--ui-icon-check</code> for the check of your icon set, or any icon in the <code>iconChecked</code> prop.`,
      solid: `A <a href="#custom-check">custom check</a>: <code>--ui-icon-check</code> for the check of your icon set, or any icon in the <code>iconChecked</code> prop.`,
      svelte: `A <a href="#custom-check">custom check</a>: <code>--ui-icon-check</code> for the check of your icon set, or any icon in the <code>iconChecked</code> snippet.`,
      html: `A <a href="#custom-check">custom check</a>: <code>--ui-icon-check</code> for the check of your icon set, or any icon in <code>.ui-icon-checked</code>.`,
    },
    `Themes can set <a href="#api"><code>--ui-menu-radius</code></a> for a corner radius of its own.`,
    `The edge reads <a href="#api"><code>--ui-border-color-raised</code></a> when a theme sets it, like drawers and elevated cards, and the separators keep <code>--ui-border-color</code>.`,
    `Themes can set <a href="#api"><code>--ui-list-item-padding-inline</code></a>. Descriptions read <code>--ui-text-subtle</code>.`,
    `The border and dividers are <a href="#api"><code>--ui-border-color</code></a>, translucent so they read the same on the raised surface.`,
    `Items are built like <code>List</code> items, with start and end icons, text and shortcuts (<a href="#basics">Basics</a>).`,
    {
      html: `New component. A <a href="#basics">popover menu</a> that anchors to its trigger, with groups, submenus and a <a href="#horizontal">horizontal</a> row of items. No JavaScript.`,
      ...components(
        `New component. A <a href="#basics">popover menu</a> that anchors to its trigger, with groups, submenus and a <a href="#horizontal">horizontal</a> row of items, built on <code>Menu</code> and <code>ListItem</code>. It opens, anchors and closes without JavaScript.`,
      ),
    },
    {
      ...slots(
        `<a href="#submenu">Submenus</a> with the <code>submenu</code> slot on <code>ListItem</code>.`,
      ),
      react: `<a href="#submenu">Submenus</a> with the <code>submenu</code> prop on <code>ListItem</code>.`,
      solid: `<a href="#submenu">Submenus</a> with the <code>submenu</code> prop on <code>ListItem</code>.`,
      svelte: `<a href="#submenu">Submenus</a> with the <code>submenu</code> snippet on <code>ListItem</code>.`,
    },
    `Menus shrink to the space on their side and flip when it's less than <code>12rem</code> (<a href="#placement">Placement</a>).`,
    {
      default: `<a href="#bordered">Dividers between items</a> with the <code>bordered</code> prop.`,
      html: `<a href="#bordered">Dividers between items</a> with <code>.ui-bordered</code>.`,
    },
    components(
      `<code>color="critical"</code> on a <code>ListItem</code> marks a destructive <a href="#custom">custom item</a>.`,
    ),
    `The menu shadow is <a href="#api"><code>--ui-shadow-overlay</code></a>, shared with drawers and select pickers.`,
    `<a href="#basics">Critical items</a> read <code>--ui-critical-text</code>.`,
    components(
      `A <code>Menu</code> without an <code>id</code> warns in development, since its trigger and items point at it (<a href="#basics">Basics</a>).`,
    ),
    `<a href="#basics">Items</a> highlight at once on hover and fade back over <code>--ui-duration-fast</code>, so the highlight trails the pointer.`,
    `Themes can make a menu spring open with <a href="#api"><code>--ui-ease-move</code></a>. It closes with <code>--ui-ease-exit</code>.`,
    `Themes can set <a href="#api"><code>--ui-menu-padding-inline</code></a>, <code>--ui-menu-min-inline-size</code>, <code>--ui-menu-heading-font-size</code> for group headings and the <code>--ui-list-item-*</code> tokens for the items, as the brutalist theme does. Shortcuts follow <code>--ui-font-family-code-inline</code>.`,
    `Themes can set <a href="#api"><code>--ui-menu-padding-block</code></a>, and <code>--ui-menu-item-size</code>, <code>--ui-menu-item-padding-block</code> and <code>--ui-menu-divider-gap</code> for menus and the select picker apart from lists, as the bootstrap, brutalist, material and shadcn themes do.`,
  ],
  message: [
    {
      ...components(
        `<a href="#stretch"><code>stretch</code></a> makes a bubble as wide as a message can be, for an audio player or a picture.`,
      ),
      html: `<a href="#stretch"><code>.ui-stretch</code></a> makes a bubble as wide as a message can be, for an audio player or a picture.`,
    },
    `Themes can set <a href="#api"><code>--ui-message-outgoing-bg-color</code></a> and <code>--ui-message-outgoing-text-color</code> for the messages you sent, as the vice-city theme does.`,
    `Themes can set <a href="#api"><code>--ui-message-bg-color</code></a>, <code>--ui-message-border-width</code>, <code>--ui-message-radius</code>, <code>--ui-message-padding-block</code>, <code>--ui-message-padding-inline</code>, <code>--ui-message-font-size</code> and <code>--ui-message-avatar-size</code> for the bubbles, and <code>--ui-control-border-color-filled</code> for a chosen reaction, as the brutalist theme does.`,
    `New: a <a href="#basics">Message</a> is a chat bubble that groups into runs, with <a href="#attachments">attachments</a>, <a href="#reactions">reactions</a> that wait for your server (<a href="#saving-reactions">saving reactions</a>), also on their own under a post with a one-tap <a href="#quick-reaction">quick reaction</a>, and a <a href="#typing">typing indicator</a>.`,
    `A chat between two people can leave out every name and avatar with <a href="#direct"><code>direct</code></a>.`,
  ],
  meter: [
    `Themes can set <a href="#api"><code>--ui-progress-block-size</code></a> for the height and <code>--ui-progress-value-border-color</code> for a line at the end of the fill, shared with Progress, as the brutalist theme does.`,
    `New: a <a href="#basics">Meter</a> draws the native <code>&lt;meter&gt;</code> like a Progress bar, for a value in a known range. <a href="#ranges"><code>low</code>, <code>high</code> and <code>optimum</code></a> color the fill, and a meter as tall as its row is a <a href="#poll">poll</a> bar.`,
  ],
  "number-field": [
    {
      ...components(
        `New component. A <a href="#basics"><code>StepButton</code></a> steps your <code>&lt;input type="number"&gt;</code> and repeats while held. The <a href="#buttons">buttons</a> take translated labels and your own icons.`,
      ),
      html: `New component. <a href="#basics"><code>&lt;opui-step-button&gt;</code></a> steps your <code>&lt;input type="number"&gt;</code> and repeats while held. The <a href="#buttons">buttons</a> take translated labels and your own icons.`,
    },
  ],
  "one-time-code": [
    `New: a <a href="#basics">One-time code</a> field draws one input as a box per character, with <a href="#grouped">grouped</a> halves, a <a href="#length">length</a> from 4 to 8, <a href="#alphanumeric">alphanumeric</a> codes, a <a href="#hidden-label">hidden label</a> and autofill you can turn off for a code read off <a href="#another-screen">another screen</a>.`,
  ],
  popover: [
    {
      default: `New component. A <a href="#basics"><code>Popover</code></a> is a panel that a button with <code>commandfor</code> opens, anchored to that button, with <a href="#placement"><code>side</code> and <code>align</code></a> and <a href="#match-width"><code>matchWidth</code></a>.`,
      html: `New component. <a href="#basics"><code>.ui-popover</code></a> is a panel that a button with <code>commandfor</code> opens, anchored to that button, with <a href="#placement">side and alignment classes</a> and <a href="#match-width"><code>.ui-match-width</code></a>.`,
    },
  ],
  progress: [
    `Themes can set <a href="#api"><code>--ui-progress-block-size</code></a> for the height of the track and <code>--ui-progress-value-border-color</code> for a line at the end of the fill, as the brutalist theme does.`,
    `The <a href="#determinate">track</a> is always outlined with <code>--ui-field-border-color</code>, so the empty part is visible.`,
    `The track reads <a href="#api"><code>--ui-track-bg-color</code></a> when a theme sets it.`,
    {
      ...slots(
        `Breaking: <a href="#variants"><code>variant="default"</code></a> is gone, since it wasn't the default look. The default is named <code>tonal</code>.`,
      ),
      html: `Breaking: <a href="#variants"><code>.ui-default</code></a> is gone, since it wasn't the default look.`,
    },
    `Breaking: <code>--_accent-color</code> is <code>--_accent</code> (<a href="#under-the-hood">Under the hood</a>).`,
    `<a href="#inline">Progress bars</a> center in table cells and lines of text.`,
    slots(
      `Breaking: <code>style</code> goes to the root, like <code>class</code>, instead of the <code>&lt;progress&gt;</code> (<a href="#api">API</a>).`,
    ),
    `<code>--_duration</code> and <code>--_ease</code> set the transition duration and easing (<a href="#under-the-hood">Under the hood</a>).`,
    {
      ...slots(
        `Breaking: a tonal <a href="#variants">progress bar</a> no longer renders <code>.ui-tonal</code>. Target <code>.ui-progress:not(.ui-filled)</code> in your CSS instead.`,
      ),
      html: `The default <a href="#variants">tonal</a> track needs no <code>.ui-tonal</code>.`,
      react: `<a href="#variants">Variants</a> name the default: <code>variant="tonal"</code>.`,
      solid: `<a href="#variants">Variants</a> name the default: <code>variant="tonal"</code>.`,
      svelte: `<a href="#variants">Variants</a> name the default: <code>variant="tonal"</code>.`,
    },
    {
      default: `<a href="#round"><code>round</code></a> draws the progress as a ring for small spaces, in browsers with typed <code>attr()</code>.`,
      html: `<a href="#round"><code>.ui-round</code></a> draws the progress as a ring for small spaces, in browsers with typed <code>attr()</code>.`,
    },
    `The bar reads <a href="#api"><code>--ui-selected-strong</code></a>, like the done part of a Stepper and a tracked Timeline, so one theme value recolors all three.`,
    `<a href="#component-properties"><code>--_loop-duration</code></a> sets the length of the <a href="#indeterminate">indeterminate</a> loop.`,
    `<a href="#component-properties"><code>--_block-size</code></a> sets the height of the track.`,
  ],
  radio: [
    `Themes can set <a href="#api"><code>--ui-radio-size</code></a> and <code>--ui-radio-dot-size</code> to size radios apart from checkboxes, as the material and brutalist themes do, and <code>--ui-choice-gap</code> and <code>--ui-choice-card-radius</code> for the label gap and the corners of cards.`,
    `<a href="#cards">Cards</a> take <code>--ui-card-padding</code>.`,
    `Themes can set <a href="#api"><code>--ui-radio-checked-bg-color</code></a> and <code>--ui-radio-dot-bg-color</code> for a ring with a dot, <code>--ui-choice-checked-border-color</code> to keep the border, <code>--ui-choice-label-font-weight</code> for the labels, <code>--ui-choice-bg-color</code> for the unchecked radio, and <code>--ui-choice-card-selected-bg-color</code> and <code>--ui-choice-card-selected-text-color</code> for checked cards, and <code>--ui-choice-card-padding</code> and <code>--ui-choice-card-shadow</code> for every card, as the brutalist theme does.`,
    {
      default: `<a href="#cards">Cards</a> with the <code>card</code> prop, <code>spread</code> for the input at the end, and <code>variant="tonal"</code> or <code>"elevated"</code>.`,
      html: `<a href="#cards">Cards</a> with <code>.ui-card</code> on the label, plus <code>.ui-spread</code>, <code>.ui-tonal</code> or <code>.ui-elevated</code>.`,
    },
    components(
      `<a href="#api"><code>label</code></a> takes the label text, a shorthand for the default slot.`,
    ),
    {
      ...slots(
        `Breaking: <a href="#label-position"><code>orientation="vertical"</code></a> replaces <code>stack</code>.`,
      ),
      html: `Breaking: <a href="#label-position"><code>.ui-vertical</code></a> replaces <code>.ui-stack</code>.`,
    },
    `The unchecked ring reads <a href="#api"><code>--ui-choice-border-color</code></a> and <code>--ui-choice-border-width</code> when a theme sets them, and <code>--ui-field-border-color</code>, which reaches 3:1 against the page by default, and <code>--ui-field-border-width</code> when it doesn't.`,
    `The checked fill and dot read <a href="#api"><code>--ui-choice-accent</code></a> and <code>--ui-choice-on-accent</code>, or <code>--ui-control-accent</code> and <code>--ui-control-on-accent</code>, when a theme sets them.`,
    `<a href="#sizes">Radios</a> are 20px, the same <code>--ui-choice-size</code> as Checkbox.`,
    `<a href="#label-alignment">Lines up</a> with the first line of the label and centers that line on the control.`,
    `Breaking: <code>--highlight-size</code> is <code>--_ripple-size</code>, <code>--thumb-scale</code> is <code>--_ripple-scale</code> and <code>--_input-size</code> is <code>--_size</code>. <code>--isLTR</code> and <code>--isRTL</code> are gone, the halo centers itself (<a href="#under-the-hood">Under the hood</a>).`,
    `Without a <a href="#hidden-label">visible label</a>, radios center in table cells and lines of text, and stay a 24px click target at every size.`,
    {
      default: `<a href="#spread">Spread</a> with the <code>spread</code> prop, like Checkbox and Switch.`,
      html: `<a href="#spread">Spread</a> with <code>.ui-spread</code>, like Checkbox and Switch.`,
    },
    {
      ...slots(
        `Breaking: set <code>error</code> on each <code>Radio</code> in an invalid group instead of <code>data-invalid</code> on the <code>Fieldset</code> (<a href="#field-group-validation">Validation</a>).`,
      ),
      html: `Breaking: mark an invalid group with <code>aria-invalid="true"</code> on each radio instead of <code>data-invalid</code> on the fieldset (<a href="#field-group-validation">Validation</a>).`,
    },
    {
      default: `<code>size</code> takes <code>"x-small"</code>. <a href="#sizes">Sizes</a>`,
      html: `Takes <code>.ui-x-small</code>. <a href="#sizes">Sizes</a>`,
    },
    `Breaking: <code>choice.css</code> holds the layout, label, end text, sizes and disabled styles shared with Checkbox and Switch. Import it with them when you <a href="#installation">install single files</a>, or use <code>components.css</code>.`,
    {
      astro: `A radio without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
      react: `A radio without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
      solid: `A radio without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
      svelte: `A radio without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
      vue: `A radio without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
    },
    slots(
      `<a href="#end-text"><code>endText</code></a> takes a string, like the <code>end-text</code> slot.`,
    ),
    {
      astro: `Breaking: no <code>type</code> prop in the types, and the native <code>size</code> isn't typed either (<a href="#api">API</a>).`,
    },
    slots(
      `Breaking: deep type imports from <code>components/Radio/types</code> are named <code>Props</code> and <code>Slots</code> (was <code>RadioProps</code> and <code>RadioSlots</code>). Import <a href="#api"><code>RadioProps</code></a> from the framework entry instead.`,
    ),
    `<code>--_duration</code> and <code>--_ease</code> set the transition duration and easing (<a href="#under-the-hood">Under the hood</a>).`,
    slots(
      `Breaking: <code>style</code> goes to the root <code>&lt;label&gt;</code>, like <code>class</code>, so <code>--_</code> properties set through it apply (<a href="#api">API</a>).`,
    ),
    components(
      `<a href="#sizes">Sizes</a> name the default: <code>size="medium"</code>.`,
    ),
    `In dark mode the checked <a href="#basics">dot</a> stays light on a fill darkened to keep 3:1 contrast.`,
    `Borders read <a href="#api"><code>--ui-field-border-width</code></a> instead of a hardcoded <code>1px</code>.`,
    `The root selector is wrapped in <code>:where()</code>, like other components, so your own selectors win (<a href="#under-the-hood">Under the hood</a>).`,
    `The hover <a href="#basics">halo</a> only shows on devices that can hover, so it no longer sticks after a tap.`,
    {
      vue: `<a href="#radio-input"><code>RadioInput</code></a> takes <code>class</code>.`,
    },
    {
      vue: `Breaking: <code>Radio</code> is generic over the ref <a href="#field-group-binding"><code>v-model</code></a> binds, so a ref of a union binds without a cast, and a <code>value</code> the ref can't hold is a type error. Type a template ref with <code>useTemplateRef()</code> instead of <code>InstanceType</code>.`,
    },
  ],
  range: [
    `Themes can set <a href="#api"><code>--ui-range-thumb-size</code></a>, <code>--ui-range-thumb-bg-color</code>, <code>--ui-range-thumb-border-color</code>, <code>--ui-range-thumb-border-width</code>, <code>--ui-range-thumb-shadow</code>, <code>--ui-range-track-block-size</code> and <code>--ui-range-track-bg-color</code>, as the bootstrap, material and shadcn themes do.`,
    `Themes can set <a href="#disabled"><code>--ui-control-disabled: fade</code></a> to keep the accent on a disabled thumb while the range fades, as the brutalist theme does.`,
    {
      ...components(
        `Breaking: <code>Range</code> is gone: use a <code>Field</code> around your <a href="#basics"><code>&lt;input type="range"&gt;</code></a>, with <code>for</code> set to its <code>id</code>, <code>aria-invalid="true"</code> when invalid and a <code>&lt;datalist&gt;</code> for <a href="#labels">labels</a>. Show the <a href="#value">value</a> yourself.`,
      ),
      react: `Breaking: <code>Range</code> is gone: use a <code>Field</code> around your <a href="#basics"><code>&lt;input type="range"&gt;</code></a>, with <code>htmlFor</code> set to its <code>id</code>, <code>aria-invalid="true"</code> when invalid and a <code>&lt;datalist&gt;</code> for <a href="#labels">labels</a>. Show the <a href="#value">value</a> yourself.`,
      html: `Breaking: <code>.ui-range</code> and <code>range.js</code> are gone: use <a href="#basics"><code>&lt;div class="ui-field"&gt;</code></a> with a <code>&lt;datalist&gt;</code> for <a href="#labels">labels</a>, and show the <a href="#value">value</a> yourself.`,
    },
    `Breaking: <code>--_thumb-bg</code>, <code>--_thumb-highlight-color</code> and <code>--_track-fill-color</code> are <code>--_accent</code>, <code>--_track-color</code> is <code>--_track-base-bg-color</code>, <code>--_track-height</code> is <code>--_track-block-size</code> and <code>--_thumb-highlight-size</code> is <code>--_thumb-ripple-size</code> (<a href="#under-the-hood">Under the hood</a>).`,
    `The empty track reaches <a href="#accessibility">3:1</a> against the page, and with more contrast takes the page color with an inset edge.`,
    `Themes can set <a href="#api"><code>--ui-choice-accent</code></a> or <code>--ui-control-accent</code> for the thumb and fill, and <code>--ui-track-bg-color</code> for the empty track.`,
    {
      ...slots(
        `Breaking: the <a href="#under-the-hood">track fill</a> is CSS only: remove code that sets <code>--_track-fill</code>.`,
      ),
      html: `The <a href="#basics">track fill</a> needs no JavaScript.`,
    },
    {
      ...slots(
        `Breaking: <a href="#variants"><code>variant="default"</code></a> and <code>variant="tonal"</code> are gone, and the default is named <code>outlined</code>.`,
      ),
      html: `Breaking: <a href="#variants"><code>.ui-default</code></a> and <code>.ui-tonal</code> are gone.`,
    },
    {
      ...components(
        `<a href="#sizes">Sizes</a> with the Field's <code>size</code>. The focus ring hugs the thumb.`,
      ),
      html: `<a href="#sizes">Sizes</a> with <code>.ui-x-small</code>, <code>.ui-small</code> and <code>.ui-large</code>. The focus ring hugs the thumb.`,
    },
    {
      html: `Breaking: mark an invalid range with <a href="#validation"><code>aria-invalid="true"</code></a> on the <code>&lt;input&gt;</code>, not <code>data-invalid</code> on the root.`,
    },
    `<a href="#under-the-hood"><code>--_duration</code> and <code>--_ease</code></a> set the transitions, <a href="#component-properties"><code>--_track-base-bg-color</code></a> the empty track at rest.`,
    `The <a href="#basics">thumb</a> shows hover styles only on devices that can hover, and its pressed ring reads <code>--ui-state-active-alpha-light</code> and <code>--ui-state-active-alpha-dark</code>, 30% in dark mode instead of 20%.`,
    `An <a href="#validation">invalid</a> range reads <code>--ui-invalid</code>.`,
  ],
  rating: [
    `Themes can set <a href="#api"><code>--ui-rating-accent</code></a> for the filled stars, as the brutalist theme does.`,
    `New: a <a href="#basics">Rating</a> draws a score as stars in a <code>&lt;meter&gt;</code>, down to a fraction, and with a <a href="#input">name</a> collects one with radios that preview on hover. Empty stars are outlines in the field border color, which reaches 3:1 against the page, so they differ from filled ones by shape as well as color. The stars, the empty stars and the clear icon are masks that <a href="#input"><code>--_star-image</code>, <code>--_star-empty-image</code> and <code>--_clear-image</code></a> replace.`,
    components(
      `<a href="#localization"><code>starLabel</code></a> takes a template per plural form, with <code>{count}</code> where the number goes, and the rating picks the form for its <code>lang</code> with <code>Intl.PluralRules</code>.`,
    ),
  ],
  select: [
    {
      ...components(
        `Breaking: <code>Select</code> is a <code>Field</code> around your <a href="#select"><code>&lt;select&gt;</code></a>, with <code>for</code> set to its <code>id</code>, and options after a <code>SelectButton</code> instead of <code>items</code>.`,
      ),
      react: `Breaking: <code>Select</code> is a <code>Field</code> around your <a href="#select"><code>&lt;select&gt;</code></a>, with <code>htmlFor</code> set to its <code>id</code>, and options after a <code>SelectButton</code> instead of <code>items</code>.`,
      html: `Breaking: the root is <code>&lt;div class="ui-field"&gt;</code>, shared with every field, and the options go in the <a href="#select"><code>&lt;select&gt;</code></a> after its <code>&lt;button&gt;</code>, without <code>.ui-list</code>.`,
    },
    `The <a href="#preselected">selected option</a> gets a check at the end, from <code>--ui-icon-check</code>, and reads <code>--ui-selected</code> and <code>--ui-on-selected</code> when a theme sets them.`,
    `The <a href="#select">picker</a> is <code>--ui-surface-raised</code> with the raised edge and <code>--ui-shadow-overlay</code>, like menus.`,
    `Helper text reads <a href="#api"><code>--ui-text-subtle</code></a>, options <code>--ui-list-item-padding-inline</code>.`,
    `<a href="#optgroup"><code>&lt;optgroup&gt;</code></a> groups take a <code>&lt;legend&gt;</code> heading, and <a href="#option-groups">group labels</a> a shade of the picker's surface and <code>--ui-text</code>.`,
    `The <a href="#select">arrow</a> is a chevron that flips when the picker opens.`,
    {
      default: `<a href="#preselected">Preselect</a> with <code>selected</code> or a bound value.`,
      react: `<a href="#preselected">Preselect</a> with <code>defaultValue</code> or <code>value</code>.`,
      html: `<a href="#preselected">Preselect</a> with <code>selected</code>.`,
    },
    slots(
      `Breaking: <code>ClassicSelect</code> is gone: use a <code>Field</code> with a <code>&lt;select&gt;</code>, which falls back to the <a href="#browser-support">browser's picker</a>.`,
    ),
    `Themes can set <a href="#api"><code>--ui-border-color-raised</code></a>, <code>--ui-ease-move</code> to spring open and <code>--ui-menu-radius</code> for the picker, which otherwise takes the field radius.`,
    `<a href="#select">Filled</a> selects fade their hover background, and options highlight at once and fade back over <code>--ui-duration-fast</code>.`,
    `<a href="#rich-options">Options</a> take avatars, icons, swatches and descriptions, and the field shows the selected one's icon and label.`,
    `Themes can set <a href="#api"><code>--ui-select-bg-color</code></a>, <code>--ui-select-text-color</code> and <code>--ui-select-arrow-inset</code> for the field, and the picker's padding, group labels, chosen option and check with the other <code>--ui-select-*</code> tokens, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-select-arrow-text-color</code></a> for the arrow, as the shadcn theme does.`,
    `A <a href="#multiple"><code>&lt;select multiple size="1"&gt;</code></a> opens the picker like any select and shows how many options are picked. Without <code>size="1"</code> it shows its options in the field like the picker's, and disabled options are dimmed.`,
  ],
  spinner: [
    `Themes can set <a href="#api"><code>--ui-spinner-border-width</code></a> and <code>--ui-spinner-opacity</code>, as the brutalist theme does.`,
    `Busy buttons and links with <code>aria-describedby</code> <a href="#blocked-by-another-use-case">get a spinner</a> now.`,
    `With more contrast the <a href="#buttons">ring</a> is opaque, so it stands out on filled buttons and links.`,
    `The spinner styles have no specificity (<code>:where()</code>), so your own <code>::before</code> rules override them (<a href="#api">API</a>).`,
    `The <a href="#sizes">ring</a> grows with the spinner and is at least <code>--ui-border-width-large</code>.`,
    `Styles use logical properties only, so the <a href="#sizes">layout</a> follows the writing mode. Horizontal left-to-right rendering is unchanged.`,
  ],
  switch: [
    `Themes can set <a href="#api"><code>--ui-switch-thumb-checked-size</code></a> for the size of a checked thumb and <code>--ui-switch-track-border-color</code> for the border of an unchecked track, as the material theme does, and <code>--ui-choice-gap</code> and <code>--ui-choice-card-radius</code> for the label gap and the corners of cards.`,
    `<a href="#cards">Cards</a> take <code>--ui-card-padding</code>.`,
    `Themes can set <a href="#api"><code>--ui-switch-thumb-border-color</code></a> and <code>--ui-switch-thumb-checked-bg-color</code> for the thumb, <code>--ui-switch-thumb-inset</code> for its space from the track's end, <code>--ui-choice-checked-border-color</code> to keep the track's border, <code>--ui-choice-label-font-weight</code> for the labels, and <code>--ui-choice-card-selected-bg-color</code> and <code>--ui-choice-card-selected-text-color</code> for checked cards, and <code>--ui-choice-card-padding</code> and <code>--ui-choice-card-shadow</code> for every card, as the brutalist theme does.`,
    {
      default: `<a href="#cards">Cards</a> with the <code>card</code> prop, <code>spread</code> for the input at the end, and <code>variant="tonal"</code> or <code>"elevated"</code>.`,
      html: `<a href="#cards">Cards</a> with <code>.ui-card</code> on the label, plus <code>.ui-spread</code>, <code>.ui-tonal</code> or <code>.ui-elevated</code>.`,
    },
    components(
      `<a href="#api"><code>label</code></a> takes the label text, a shorthand for the default slot.`,
    ),
    `Breaking: <code>--_track-height</code> and <code>--_track-width</code> are <code>--_track-block-size</code> and <code>--_track-inline-size</code>, <code>--_accent-contrast</code> is <code>--_on-accent</code>, and the <code>--_dot-*</code> properties are <code>--_thumb-*</code> (<a href="#under-the-hood">Under the hood</a>).`,
    {
      ...slots(
        `Breaking: <a href="#label-position"><code>orientation="vertical"</code></a> replaces <code>stack</code>.`,
      ),
      html: `Breaking: <a href="#label-position"><code>.ui-vertical</code></a> replaces <code>.ui-stack</code>.`,
    },
    `The unchecked thumb reads <a href="#api"><code>--ui-switch-thumb-bg-color</code></a>, and the unchecked track <code>--ui-switch-track-bg-color</code> ahead of <code>--ui-track-bg-color</code> when a theme sets them.`,
    `The unchecked track border reads <a href="#api"><code>--ui-choice-border-color</code></a> and <code>--ui-choice-border-width</code> when a theme sets them, and <code>--ui-field-border-color</code> and <code>--ui-field-border-width</code> when it doesn't, like the checkbox and radio borders.`,
    `The checked track reads <a href="#api"><code>--ui-choice-accent</code></a>, or <code>--ui-control-accent</code>, and the unchecked track <code>--ui-track-bg-color</code> when a theme sets them.`,
    `Each <a href="#api">track width</a> is twice its track height until a theme sets it.`,
    slots(
      `Breaking: <a href="#sizes"><code>size="small"</code></a> replaces <code>small</code>.`,
    ),
    `<a href="#label-alignment">Lines up</a> with the first line of the label and centers that line on the control.`,
    `Without a <a href="#hidden-label">visible label</a>, switches center in table cells and lines of text, and stay a 24px click target at every size.`,
    {
      ...slots(
        `Breaking: <code>error</code> only sets <code>aria-invalid="true"</code> on the input. Set <code>error</code> on each switch in an invalid <a href="#field-group-validation">group</a>.`,
      ),
      html: `Breaking: mark an invalid switch with <code>aria-invalid="true"</code> on the <code>&lt;input&gt;</code> instead of <code>data-invalid</code> on the root, also in a <a href="#field-group-validation">group</a> (<a href="#validation">Validation</a>).`,
    },
    {
      default: `<code>size</code> takes <code>"x-small"</code> and <code>"large"</code>. <a href="#sizes">Sizes</a>`,
      html: `Takes <code>.ui-x-small</code> and <code>.ui-large</code>. <a href="#sizes">Sizes</a>`,
    },
    `Breaking: <code>--_accent-color</code> is <code>--_accent</code>, and <code>--_transition-time</code> and <code>--_transition-tf</code> are <code>--_motion</code> and <code>--_ease</code>, which only time the card focus ring now that the switch turns on and off at once (<a href="#under-the-hood">Under the hood</a>).`,
    `Breaking: <code>choice.css</code> holds the layout, label, end text, sizes and disabled styles shared with Checkbox and Radio. Import it with them when you <a href="#installation">install single files</a>, or use <code>components.css</code>.`,
    {
      react: `A switch without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
      solid: `A switch without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
      svelte: `A switch without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
      vue: `A switch without a <a href="#visible-label">label</a>, <code>aria-label</code> or <code>aria-labelledby</code> warns in development.`,
    },
    slots(
      `<a href="#end-text"><code>endText</code></a> takes a string, like the <code>end-text</code> slot.`,
    ),
    {
      astro: `Breaking: no <code>type</code> prop in the types (<a href="#api">API</a>).`,
    },
    `A checked invalid switch turns its track red, like Checkbox and Radio (<a href="#validation">Validation</a>).`,
    slots(
      `Breaking: deep type imports from <code>components/Switch/types</code> are named <code>Props</code> and <code>Slots</code> (was <code>SwitchProps</code> and <code>SwitchSlots</code>). Import <a href="#api"><code>SwitchProps</code></a> from the framework entry instead.`,
    ),
    slots(
      `Breaking: <code>style</code> goes to the root <code>&lt;label&gt;</code>, like <code>class</code>, so <code>--_</code> properties set through it apply (<a href="#api">API</a>).`,
    ),
    components(
      `<a href="#sizes">Sizes</a> name the default: <code>size="medium"</code>.`,
    ),
    `In dark mode the <a href="#basics">thumb</a> stays light on a checked track darkened to keep 3:1 contrast.`,
    `Borders read <a href="#api"><code>--ui-field-border-width</code></a> instead of a hardcoded <code>1px</code>.`,
    `Styles use logical properties only, so the <a href="#basics">layout</a> follows the writing mode. Horizontal left-to-right rendering is unchanged.`,
    `The <a href="#basics">switch</a> turns on and off at once, so a click or tap shows right away.`,
    `An invalid switch colors its <a href="#validation">track border</a> with <code>--ui-invalid</code>, like an invalid checkbox, instead of drawing a ring around the track.`,
    {
      vue: `<a href="#switch-input"><code>SwitchInput</code></a> takes <code>class</code>.`,
    },
    {
      vue: `Breaking: <code>Switch</code> is generic over the ref <a href="#field-group-binding"><code>v-model</code></a> binds, so a ref of a union binds without a cast, and a <code>value</code> the ref can't hold is a type error. Type a template ref with <code>useTemplateRef()</code> instead of <code>InstanceType</code>.`,
    },
  ],
  table: [
    `The caption reads <a href="#api"><code>--ui-text-subtle</code></a>.`,
    `Themes can set <a href="#api"><code>--ui-table-border-width</code></a> and <code>--ui-table-column-border-width</code> for the lines, <code>--ui-table-radius</code>, <code>--ui-table-font-size</code> and the cell padding, the fill, text color and weight of the header and footer, the size, weight, color, padding and alignment of the caption, and the hover fill of a row (the <code>--ui-table-*</code> tokens), as the example themes do.`,
    {
      astro: `Breaking: import the parts by their flat names, such as <a href="#api"><code>TableHead</code></a>. The <code>Table.Head</code> aliases are gone.`,
    },
    slots(
      `Breaking: the part files are <code>TableBody.*</code>, <code>TableCell.*</code>, <code>TableColumn.*</code>, <code>TableColumnGroup.*</code>, <code>TableHead.*</code>, <code>TableHeaderCell.*</code> and <code>TableRow.*</code>. Update deep <code>opui-css/components/*</code> imports (<a href="#api">API</a>).`,
    ),
    `A checkbox alone in a cell is centered (<a href="#controls-in-cells">Controls in cells</a>).`,
    {
      default: `<a href="#density">Dense</a> tables have less block padding.`,
      html: `<a href="#density">Dense</a> tables (<code>.ui-dense</code>) have less block padding.`,
    },
    `<a href="#controls-in-cells">Fields and selects in cells</a> keep a <code>12ch</code> minimum width, in every density.`,
    {
      default: `<a href="#sticky-header">Sticky header</a> with the <code>stickyHeader</code> prop.`,
      html: `<a href="#sticky-header">Sticky header</a> with <code>.ui-sticky-header</code>.`,
    },
    {
      default: `<a href="#numbers">Number columns</a> with <code>numeric</code> on <code>TableCell</code> and <code>TableHeaderCell</code>.`,
      html: `<a href="#numbers">Number columns</a> with <code>.ui-numeric</code> on the cells.`,
    },
    {
      default: `<a href="#in-a-card">Tables in a card</a>: <code>flush</code> drops the block margin and <code>overflow="scroll"</code> scrolls the columns sideways.`,
      html: `<a href="#in-a-card">Tables in a card</a>: <code>.ui-flush</code> drops the block margin and <code>.ui-overflow-scroll</code> scrolls the columns sideways.`,
    },
    `Breaking: <code>--_table-border-radius</code> is <code>--_radius</code> (<a href="#under-the-hood">Under the hood</a>).`,
    slots(
      `Breaking: <a href="#api"><code>TableColumn</code> <code>width</code></a> takes a CSS length; a declaration string such as <code>"min-width: 10rem"</code> is no longer parsed, pass <code>style</code> instead.`,
    ),
    components(
      `<a href="#advanced"><code>TableCaption</code> and <code>TableFoot</code></a> render the caption and the footer rows.`,
    ),
    components(
      `<a href="#api">Every part</a> has its own props type, such as <code>TableBodyProps</code> and <code>TableCellProps</code>, exported from every framework.`,
    ),
    slots(
      `Breaking: deep type imports from <code>components/Table/types</code> have one type per part, such as <a href="#api"><code>TableCellProps</code></a>, instead of <code>SectionProps</code>, and <code>TableColumnProps</code> instead of <code>ColumnProps</code>.`,
    ),
    `<code>--_duration</code> and <code>--_ease</code> set the transition duration and easing (<a href="#under-the-hood">Under the hood</a>).`,
    `The <a href="#sticky-header">sticky header</a> shadow reads <code>--ui-shadow-scroll</code>.`,
    slots(
      `Breaking: <code>variant</code> is <a href="#density"><code>density</code></a>, with <code>normal</code> as the default.`,
    ),
    `Borders read <a href="#api"><code>--ui-border-width</code></a> instead of a hardcoded <code>1px</code>.`,
    `<a href="#normal">Rows</a> only show hover styles on devices that can hover, so they no longer stick after a tap.`,
    `Styles use logical properties only, so the <a href="#normal">layout</a> follows the writing mode. Horizontal left-to-right rendering is unchanged.`,
    {
      default: `<a href="#sorting">Sorting</a>: <code>SortableTable</code> and <code>sortable</code> header cells sort by a column: they set <code>aria-sort</code> and fire a cancelable <code>sort</code> event for your data, and with <code>reorder</code> move the rows too, with the <code>&lt;opui-sortable-table&gt;</code> custom element, which the component loads. <code>ascendingLabel</code> and <code>descendingLabel</code> translate what it announces. In Chromium the rows slide to their new places.`,
      html: `<a href="#sorting">Sorting</a>: <code>&lt;opui-sortable-table&gt;</code> sorts by a header marked <code>data-sort</code>: it sets <code>aria-sort</code>, fires a cancelable <code>sort</code> event and, with <code>reorder</code>, moves the rows too. Import <code>opui-css/elements/sortable-table.js</code>. <code>ascending-label</code> and <code>descending-label</code> translate what it announces. In Chromium the rows slide to their new places.`,
    },
    `<a href="#density">Rows</a> highlight at once on hover and fade back over <code>--ui-duration-fast</code>.`,
    `Themes can set <a href="#api"><code>--ui-table-radius</code></a>, <code>--ui-table-column-border-width</code>, the cell padding, the header and footer background, the footer weight, the row hover and the caption with the other <code>--ui-table-*</code> tokens, as the brutalist theme does.`,
  ],
  stat: [
    `In Chromium, a <a href="#cards">value</a> that can't wrap, such as a large amount, shrinks to fit a narrow stat instead of running past it.`,
    `New: a <a href="#basics">Stat</a> shows one number with its label and the change behind it, in a row of <a href="#cards">cards</a> on a dashboard.`,
  ],
  stepper: [
    `Themes can set <a href="#api"><code>--ui-stepper-border-color</code></a> for the current and done markers and the line between done steps, and <code>--ui-stepper-current-bg-color</code> for the current marker, as the brutalist theme does.`,
    `The <a href="#custom-check">check</a> reads <code>--ui-icon-check</code>, shared with menus and selects.`,
    `New: a <a href="#basics">Stepper</a> shows where someone is in a flow of steps, like a checkout, with <a href="#complete">complete</a> steps, steps with an <a href="#errors">error</a> and a <a href="#narrow">vertical</a> layout in narrow containers.`,
    routed(
      (link, typed) =>
        `The link of a passed step takes <a href="#api"><code>as</code></a>: the link component of your router, such as ${link}, which gets the <code>href</code>.${typed}`,
    ),
  ],
  tabs: [
    components(
      `A <code>TabsItem</code> outside its tabs without a <code>name</code>, or a <code>TabsLabel</code> outside its item without <code>for</code>, warns in development (<a href="#basics">Basics</a>).`,
    ),
    `Themes can set <a href="#api"><code>--ui-tabs-text-color</code></a>, <code>--ui-tabs-radius</code>, <code>--ui-tabs-selected-border-color</code>, <code>--ui-tabs-gap</code> to set tabs apart, <code>--ui-tabs-line-size</code>, and <code>--ui-tabs-divider-border-width</code> for a line under <code>.ui-line</code> tabs, as the bootstrap, govuk, material and shadcn themes do.`,
    `<a href="#without-panels">Tabs without panels</a> are a radio group: give them <code>role="radiogroup"</code> and an <code>aria-label</code> that <a href="#accessibility">names the group</a>. Tabs with panels take no role.`,
    `<a href="#without-panels">Tabs without panels</a> size to their labels, also in a row next to a heading.`,
    `<a href="#api"><code>--_panel-gap</code></a> sets the space between the tab list and the panel.`,
    `Unselected labels read <a href="#api"><code>--ui-text-subtle</code></a>.`,
    {
      default: `<a href="#stretch">Stretch</a> the tabs over the row in equal columns with <code>stretch</code>.`,
      html: `<a href="#stretch">Stretch</a> the tabs over the row in equal columns with <code>.ui-stretch</code>.`,
    },
    `Themes can set <a href="#api"><code>--ui-tabs-accent</code></a> for the selected label and the <a href="#line">line</a> indicator, and style the track, the pill, the padding, the height and the line with the other <code>--ui-tabs-*</code> tokens, as the brutalist theme does.`,
    `The <a href="#basics">selected pill</a> has a border, <code>--ui-control-border-color</code> or the field border, so it reaches 3:1 against the track without the shadow.`,
    `The outlined track reads <a href="#api"><code>--ui-control-border-color</code></a> for its border, like outlined buttons.`,
    {
      astro: `Breaking: import the parts by their flat names, such as <a href="#api"><code>TabsItem</code></a>. The <code>Tabs.Item</code> aliases are gone.`,
    },
    `Breaking: <a href="#basics">restyled</a> as a segmented control. <code>--_accent-color</code> and <code>--_bg-color</code> are gone, use a <a href="#filled">variant</a> or <code>--_selected-bg-color</code>, <code>--_selected-text-color</code>, <code>--_indicator-bg-color</code> and <code>--_track-bg-color</code>.`,
    `In dark mode the <a href="#basics">selected pill</a> is <code>--ui-text-strong</code> at <code>--ui-state-selected-alpha-accent</code>, so it follows a theme's grays.`,
    {
      ...slots(
        `Breaking: no <code>tablist</code>, <code>tab</code> or <code>tabpanel</code> roles, so screen readers announce the <a href="#accessibility">radios</a> they are. <code>TabsItem</code> and <code>TabsPanel</code> no longer take <code>panelId</code>, and <code>TabsPanel</code> no longer takes <code>tabId</code>.`,
      ),
      html: `Breaking: no <code>tablist</code>, <code>tab</code> or <code>tabpanel</code> roles, so screen readers announce the <a href="#accessibility">radios</a> they are. Tabs with panels take no role, and tabs without panels get <code>role="radiogroup"</code> and an <code>aria-label</code> on <code>.ui-tabs</code>. Style <code>.ui-label</code> and <code>.ui-panel</code> instead of <code>[role="tab"]</code> and <code>[role="tabpanel"]</code>.`,
    },
    {
      ...slots(
        `Breaking: <code>TabsTab</code> is <a href="#api"><code>TabsLabel</code></a>, and the parts render <code>.ui-input</code>, <code>.ui-label</code> and <code>.ui-panel</code> instead of <code>.ui-tab-input</code>, <code>.ui-tab-label</code> and <code>.ui-tab-panel</code>.`,
      ),
      html: `Breaking: the parts are <a href="#api"><code>.ui-input</code></a>, <code>.ui-label</code> and <code>.ui-panel</code> instead of <code>.ui-tab-input</code>, <code>.ui-tab-label</code> and <code>.ui-tab-panel</code>.`,
    },
    {
      default: `Breaking: tabs that don't fit <a href="#overflow">scroll</a> sideways on one row instead of wrapping. Give them a width inside flex and grid layouts that size to their content, or wrap them with <code>overflow="wrap"</code>.`,
      html: `Breaking: tabs that don't fit <a href="#overflow">scroll</a> sideways on one row instead of wrapping. Give them a width inside flex and grid layouts that size to their content, or wrap them with <code>.ui-overflow-wrap</code>.`,
    },
    {
      default: `Tabs that <a href="#overflow">wrap</a> onto more rows with <code>overflow="wrap"</code>.`,
      html: `Tabs that <a href="#overflow">wrap</a> onto more rows with <code>.ui-overflow-wrap</code>.`,
    },
    {
      default: `<a href="#filled">Filled</a>, <a href="#line">line</a> and <a href="#outlined">outlined</a> variants with the <code>variant</code> prop.`,
      html: `<a href="#filled">Filled</a>, <a href="#line">line</a> and <a href="#outlined">outlined</a> variants with <code>.ui-filled</code>, <code>.ui-line</code> and <code>.ui-outlined</code>.`,
    },
    `<code>--_duration</code> and <code>--_ease</code> set the transition duration and easing (<a href="#under-the-hood">Under the hood</a>).`,
    `The selected tab's shadow reads <a href="#api"><code>--ui-shadow-selected</code></a>, so themes can change or remove it.`,
    `Labels read <a href="#api"><code>--ui-font-size-control</code></a> for their font size, like buttons.`,
    `The selected tab of <a href="#filled">filled</a> tabs reads <code>--ui-selected-strong</code> and <code>--ui-on-selected-strong</code>, and <code>--ui-control-border-color-filled</code> for its border, like filled buttons.`,
    components(
      `<a href="#basics">Variants</a> name the default: <code>variant="tonal"</code>.`,
    ),
    slots(
      `Breaking: <code>TabsItem</code> <code>open</code> is <a href="#basics"><code>checked</code></a>.`,
    ),
    slots(
      `Breaking: <code>TabsItem</code> <code>tabId</code> is <a href="#api"><code>id</code></a>, and <code>TabsLabel</code> <code>tabId</code> is <code>for</code>, the native names.`,
    ),
    {
      astro: `<code>value</code> on <code>Tabs</code> selects the item whose <code>value</code> matches (<a href="#binding">Binding</a>).`,
      react: `<code>Tabs</code> take <code>value</code>, <code>defaultValue</code> and <code>onValueChange</code> to control the selected tab (<a href="#binding">Binding</a>).`,
      solid: `<code>Tabs</code> take <code>value</code>, <code>defaultValue</code> and <code>onValueChange</code> to control the selected tab (<a href="#binding">Binding</a>).`,
      svelte: `Bind the selected tab with <code>bind:value</code> on <code>Tabs</code> (<a href="#binding">Binding</a>).`,
      vue: `Bind the selected tab with <code>v-model</code> on <code>Tabs</code> (<a href="#binding">Binding</a>).`,
    },
    {
      vue: `Breaking: <code>Tabs</code> is generic over the ref <a href="#binding"><code>v-model</code></a> binds, so a ref of a union binds without a cast. Type a template ref with <code>useTemplateRef()</code> instead of <code>InstanceType</code>.`,
    },
    `Tabs draw the focus ring at <a href="#api"><code>--ui-focus-ring-inset</code></a>, like every other inset ring, except <a href="#vertical">vertical</a> tabs and tabs that wrap (<code>overflow="wrap"</code>, <code>.ui-overflow-wrap</code>) outside an Accordion, Card or Dialog.`,
    `Styles use logical properties only, so the <a href="#basics">layout</a> follows the writing mode. Horizontal left-to-right rendering is unchanged.`,
    `The selected pill, and the line of <a href="#line">line tabs</a>, slides to the tab you select, where anchor positioning works (<a href="#basics">Basics</a>).`,
    `Themes can make the selected pill and line spring to the next tab with <a href="#api"><code>--ui-ease-move</code></a>.`,
    {
      default: `<a href="#vertical">Vertical</a> tabs with <code>orientation="vertical"</code>: the tabs in a column at the side and the panel beside them, like the sections of a settings page.`,
      html: `<a href="#vertical">Vertical</a> tabs with <code>.ui-vertical</code>: the tabs in a column at the side and the panel beside them, like the sections of a settings page.`,
    },
  ],
  "text-field": [
    {
      ...components(
        `Breaking: <code>TextField</code> is a <code>Field</code> around your <a href="#input"><code>&lt;input&gt;</code></a>, with <code>for</code> set to its <code>id</code>. A <code>PasswordToggle</code> in <code>end</code> replaces <code>passwordToggle</code>.`,
      ),
      react: `Breaking: <code>TextField</code> is a <code>Field</code> around your <a href="#input"><code>&lt;input&gt;</code></a>, with <code>htmlFor</code> set to its <code>id</code>. A <code>PasswordToggle</code> in <code>end</code> replaces <code>passwordToggle</code>.`,
      html: `Breaking: the root is <a href="#input"><code>&lt;div class="ui-field"&gt;</code></a>, shared with every field.`,
    },
    {
      default: `<a href="#password-toggle">Password toggle</a> with <code>PasswordToggle</code>.`,
      html: `<a href="#password-toggle">Password toggle</a> with <code>&lt;opui-password-toggle&gt;</code>.`,
    },
    slots(
      `Breaking: <code>type="numeric"</code> is gone: use <a href="#numeric-vs-input-type-number"><code>inputmode="numeric"</code> and <code>pattern="[0-9]*"</code></a>, or a number field for an amount.`,
    ),
    `The <a href="#autosuggest">autosuggest</a> arrow is the Select chevron at every size.`,
    `Breaking: <code>field.css</code> replaces <code>text-field.css</code> and <code>text-input.css</code>, <a href="#autosuggest">autosuggest</a> styles included.`,
  ],
  textarea: [
    {
      ...components(
        `Breaking: <code>Textarea</code> is a <code>Field</code> around your <a href="#textarea"><code>&lt;textarea&gt;</code></a>, with <code>for</code> set to its <code>id</code>. A <code>CharacterCount</code> in the end text replaces <code>characterCount</code>.`,
      ),
      react: `Breaking: <code>Textarea</code> is a <code>Field</code> around your <a href="#textarea"><code>&lt;textarea&gt;</code></a>, with <code>htmlFor</code> set to its <code>id</code>. A <code>CharacterCount</code> in <code>endText</code> replaces <code>characterCount</code>.`,
      html: `Breaking: the root is <a href="#textarea"><code>&lt;div class="ui-field"&gt;</code></a>, shared with every field.`,
    },
    `A <a href="#affix">button</a> in the start or end, like a send button, centers on the first line and stays out of the name, and Tab follows the drawn order.`,
    `At least three lines tall at every size, or <a href="#rows"><code>rows</code></a> lines with typed <code>attr()</code>.`,
    {
      ...components(
        `<a href="#character-count"><code>CharacterCount</code></a> shows the count out of <code>maxlength</code> and announces what's left near the limit.`,
      ),
      html: `<a href="#character-count"><code>&lt;opui-character-count&gt;</code></a> in the end text shows the count out of <code>maxlength</code> and announces what's left near the limit.`,
    },
  ],
  timeline: [
    `Themes can set <a href="#api"><code>--ui-timeline-border-color</code></a> for the current marker and the tracked line, and <code>--ui-timeline-current-shadow</code> for the halo around the current marker, as the brutalist theme does.`,
    `New: a <a href="#basics">Timeline</a> lists dated events with markers and a connecting line, with <a href="#colors">colors</a>, a <a href="#current">current item</a> and a <a href="#tracked">tracked</a> line.`,
  ],
  toast: [
    {
      default: `New component. <a href="#basics">Toasts</a> that confirm an action and dismiss themselves, shown by a button with <code>command="--toast"</code> or <a href="#from-a-script"><code>toast()</code></a>, run by the <code>&lt;opui-toaster&gt;</code> custom element, which the component loads. <a href="#action"><code>action</code></a> adds a button like Undo. <a href="#position"><code>side</code> and <code>align</code></a> choose the corner. A dismissed toast fades out and the stack closes the gap.`,
      html: `New component. <a href="#basics">Toasts</a> that confirm an action and dismiss themselves, shown by a button with <code>command="--toast"</code> or <a href="#from-a-script"><code>toast()</code></a>. Import <code>opui-css/elements/toaster.js</code> for the <code>&lt;opui-toaster&gt;</code> custom element that runs them. <a href="#action"><code>action</code></a> adds a button like Undo. A dismissed toast fades out and the stack closes the gap.`,
    },
    `A toast has a <a href="#severities">border</a> in the field border color or its severity's color, so it stands out from what's behind it in dark mode too. A theme that sets <a href="#api"><code>--ui-border-color-raised</code></a> keeps its own edge.`,
    `Themes can make toasts spring in with <a href="#api"><code>--ui-ease-move</code></a>.`,
    `Toasts follow the callout tokens a theme sets, such as <a href="#api"><code>--ui-callout-bg-color</code></a>, <code>--ui-callout-padding</code> and <code>--ui-callout-radius</code>, and <code>--ui-toast-gap</code> sets the gap between a toast's icon, text and buttons.`,
    `Themes can set <a href="#api"><code>--ui-toast-bg-color</code></a> and <code>--ui-toast-text-color</code> for every toast, as the material theme does for its snackbars, and <code>--ui-toast-padding-block</code>, <code>--ui-toast-padding-inline</code>, <code>--ui-toast-radius</code>, <code>--ui-toast-font-size</code>, <code>--ui-toast-shadow</code> and <code>--ui-toast-max-inline-size</code>, as the bootstrap theme does.`,
    `With <code>viewport-fit=cover</code>, toasts stay clear of a phone's notch and home indicator (<a href="#position">Position</a>).`,
    `A modal dialog <a href="#in-a-dialog">gets a toaster of its own</a>, and a toaster outside the open dialog warns in the console.`,
    {
      default: `Each toast fires a <a href="#dismissed"><code>dismiss</code></a> event as it goes, from a timeout, Close, Esc or the limit.`,
      react: `<a href="#dismissed"><code>onDismiss</code></a> runs as each toast goes, from a timeout, Close, Esc or the limit.`,
      solid: `<a href="#dismissed"><code>onDismiss</code></a> runs as each toast goes, from a timeout, Close, Esc or the limit.`,
      svelte: `<a href="#dismissed"><code>ondismiss</code></a> runs as each toast goes, from a timeout, Close, Esc or the limit.`,
      vue: `<a href="#dismissed"><code>@dismiss</code></a> runs as each toast goes, from a timeout, Close, Esc or the limit.`,
    },
    {
      default: `<a href="#click-through"><code>clickThrough</code></a> lets clicks and taps through the toasts to what's under them, except on their buttons.`,
      html: `<a href="#click-through"><code>.ui-click-through</code></a> lets clicks and taps through the toasts to what's under them, except on their buttons.`,
    },
    `At most three toasts show at once, and <a href="#limit"><code>limit</code></a> changes it. Past it, the oldest is dismissed.`,
    `The severity and close <a href="#icons">icons</a> are the Callout's masks, so the <code>--ui-icon-*</code> tokens swap them for your own, on one toaster or in the theme.`,
    `A critical toast is announced through an <a href="#accessibility">assertive region</a>, so it interrupts other speech.`,
    {
      ...slots(
        `Breaking: <a href="#basics"><code>Toaster</code></a> replaces <code>Toast</code>. Show toasts with <a href="#from-a-script"><code>toast()</code></a> instead of <code>showToast()</code>.`,
      ),
      html: `Breaking: <code>.ui-toast</code>, <code>toast.css</code> and <code>css/js/toast.js</code> are gone. Use <a href="#basics"><code>&lt;opui-toaster&gt;</code></a> and <a href="#from-a-script"><code>toast()</code></a> from <code>opui-css/elements/toaster.js</code>.`,
    },
  ],
  toggle: [
    {
      default: `In Chromium, a <a href="#multi-select">multi-select group</a> is one tab stop and the arrow keys move between its buttons, through the <code>focusgroup</code> it renders.`,
      html: `Give a <a href="#multi-select">multi-select group</a> <code>focusgroup="toolbar inline"</code>, and in Chromium it is one tab stop and the arrow keys move between its buttons.`,
    },
    `Themes can set <a href="#api"><code>--ui-font-size-control-large</code></a>, <code>--ui-font-size-control-small</code> and <code>--ui-font-size-control-x-small</code> for large, small and x-small toggle buttons, as the bootstrap theme does, and <code>--ui-control-bg-color</code> and <code>--ui-control-icon-size</code> for every control at once. With <code>--ui-button-hover: none</code>, toggle buttons keep their fill on hover.`,
    `Themes can set <a href="#disabled"><code>--ui-control-disabled: fade</code></a> to fade unchecked disabled toggle buttons like checked ones and keep their colors, as the brutalist theme does.`,
    `Themes can set <a href="#api"><code>--ui-toggle-button-hover-bg-color</code></a>, <code>--ui-toggle-button-font-weight</code>, <code>--ui-toggle-button-padding-inline</code> and <code>--ui-toggle-button-gap</code>, as the brutalist theme does.`,
    `Breaking: <code>--_border-radius</code> is <code>--_radius</code> on <code>ToggleGroup</code> (<a href="#under-the-hood">Under the hood</a>).`,
    `A <a href="#toggle-button">standalone toggle</a> takes <code>--ui-shadow-control</code> like buttons, and corners are capped at half the height so a round radius doesn't clip <a href="#toggle-group">groups</a>.`,
    `A <a href="#toggle-button">checked <code>ToggleButton</code></a> is filled with <code>--ui-primary</code> in every contrast mode, not only a tint.`,
    `A checked <code>ToggleButton</code> reads <a href="#api"><code>--ui-toggle-button-selected-bg-color</code></a>, <code>--ui-toggle-button-selected-text-color</code> and <code>--ui-toggle-button-selected-border-color</code>, then <code>--ui-selected</code> and <code>--ui-on-selected</code>, when a theme sets them, so the material theme fills toggles with its inverse surface and lists with its tonal one. Themes can set <code>--ui-toggle-button-checked: instant</code> to switch the colors at once and leave the motion to the corners, as the material theme does.`,
    `A <a href="#toggle-button">checked <code>ToggleButton</code></a> reads <code>--ui-control-border-color-filled</code> for its border, like filled buttons.`,
    `<code>ToggleButton</code> and <code>ToggleGroup</code> read <a href="#api"><code>--ui-control-border-color</code></a> for their border, like outlined buttons.`,
    `Themes can set <a href="#api"><code>--ui-toggle-group-gap</code></a>, <code>--ui-toggle-group-inner-radius</code>, <code>--ui-toggle-group-inner-selected-radius</code>, <code>--ui-toggle-group-inner-active-radius</code> and <code>--ui-toggle-group-button-inline-size</code> to set the buttons of a horizontal <code>ToggleGroup</code> apart, each with its own corners, like Material's connected button group, as the material theme does.`,
    `Themes can set <a href="#api"><code>--ui-ease-shape</code></a> and <code>--ui-duration-shape</code> for the inner corners of the buttons in a <a href="#toggle-group"><code>ToggleGroup</code></a> with a gap as they are selected or pressed, as the material theme does.`,
    slots(
      `Breaking: <a href="#toggle-button"><code>ToggleButton</code></a> no longer generates an input <code>id</code>. Pass <a href="#api"><code>id</code></a> when something outside the component references the input.`,
    ),
    {
      default: `<a href="#sizes">Large</a> size with <code>size="large"</code>.`,
      html: `<a href="#sizes">Large</a> size with <code>.ui-large</code>.`,
    },
    `<a href="#sizes">Small and x-small</a> toggles use smaller text, like <code>Button</code>.`,
    {
      default: `<a href="#overflow">Groups wrap</a> when they don't fit, onto balanced rows in Chromium, or scrolls with <code>overflow="scroll"</code> or truncates with <code>overflow="shrink"</code>.`,
      html: `<a href="#overflow">Groups wrap</a> when they don't fit, onto balanced rows in Chromium, or scrolls with <code>.ui-overflow-scroll</code> or truncates with <code>.ui-overflow-shrink</code>.`,
    },
    `Breaking: no <code>.ui-disabled</code>. A <a href="#toggle-button">toggle</a> looks disabled when its input is <code>disabled</code>.`,
    `Breaking: <code>ToggleButton</code> <code>--_button-bg-color</code> is <code>--_selected-bg-color</code> for the checked button, and <code>--_svg-size</code> is <code>--_icon-size</code>, which sizes direct child <code>svg</code>s like Button (<a href="#under-the-hood">Under the hood</a>).`,
    slots(
      `Breaking: <a href="#sizes"><code>size="default"</code></a> is <code>size="medium"</code> on <code>ToggleGroup</code>, like every sized component.`,
    ),
    `A disabled <a href="#disabled">toggle</a> dims like a disabled button, and hover tints with <code>--ui-text-strong</code> at the button hover strength, so it follows a theme's grays.`,
    components(
      `<code>ToggleGroup</code> warns in development when it has no <a href="#accessibility"><code>aria-label</code></a> or <code>aria-labelledby</code>.`,
    ),
    {
      astro: `<code>value</code> on <code>ToggleGroup</code> checks the buttons whose <code>value</code> matches (<a href="#binding">Binding</a>).`,
      react: `<code>ToggleGroup</code> takes <code>value</code>, <code>defaultValue</code> and <code>onValueChange</code> to control the selection (<a href="#binding">Binding</a>).`,
      solid: `<code>ToggleGroup</code> takes <code>value</code>, <code>defaultValue</code> and <code>onValueChange</code> to control the selection (<a href="#binding">Binding</a>).`,
      svelte: `Bind the selection with <code>bind:value</code> on <code>ToggleGroup</code> (<a href="#binding">Binding</a>).`,
      vue: `Bind the selection with <code>v-model</code> on <code>ToggleGroup</code> (<a href="#binding">Binding</a>).`,
    },
    {
      vue: `A standalone <code>ToggleButton</code> binds its checked state with <code>v-model</code> (<a href="#binding">Binding</a>).`,
    },
    {
      vue: `Breaking: <code>ToggleButton</code> and <code>ToggleGroup</code> are generic over the ref <a href="#binding"><code>v-model</code></a> binds, so a ref of a union binds without a cast. Type a template ref with <code>useTemplateRef()</code> instead of <code>InstanceType</code>.`,
    },
    slots(
      `Breaking: <code>style</code> on <code>ToggleButton</code> goes to the root, like <code>class</code>, instead of the <code>&lt;input&gt;</code> (<a href="#api">API</a>).`,
    ),
    components(
      `<a href="#vertical-orientation"><code>orientation</code></a> on <code>ToggleGroup</code> takes <code>"horizontal"</code>, the default.`,
    ),
    `A <a href="#toggle-button">toggle button</a> grows with its content from <code>--ui-button-size</code> instead of having a fixed height.`,
    `<code>--_duration</code> and <code>--_ease</code> set the duration and easing of the hover, selected and focus ring transitions, <code>--_color-duration</code> that of the fill, border and text, which is <code>--_duration</code> unless <code>--ui-toggle-button-checked</code> is <code>instant</code>, and <code>--_shape-duration</code> that of the corners (<a href="#under-the-hood">Under the hood</a>).`,
    `Corners follow <code>--ui-radius</code>, and <a href="#api"><code>--ui-button-radius</code></a> overrides it when a theme sets it, so one token squares or rounds every component.`,
    `The default size reads <a href="#api"><code>--ui-font-size-control</code></a> for its font size, like buttons.`,
    components(
      `<a href="#sizes">Sizes</a> name the default: <code>size="medium"</code>.`,
    ),
    slots(
      `Breaking: <code>ToggleButton</code> <code>pressed</code> is <a href="#single-select"><code>checked</code></a>.`,
    ),
    slots(
      `Breaking: <code>ToggleGroup</code> <code>selection</code> is <a href="#multi-select"><code>multiple</code></a>, and a group is <a href="#single-select">single-select</a> by default.`,
    ),
    slots(
      `Breaking: <code>ToggleButton</code> <a href="#api"><code>value</code></a> no longer falls back to <code>label</code>.`,
    ),
    `The <a href="#toggle-button">toggle button</a> focus ring sits at <code>--ui-focus-ring-inset</code>, like every other inset ring.`,
    `Borders read <a href="#api"><code>--ui-border-width</code></a> instead of a hardcoded <code>1px</code>.`,
    `<code>ToggleGroup</code> styles sit in the <code>components.extended</code> layer, like <code>ControlGroup</code> (<a href="#toggle-group">Toggle group</a>).`,
    `<a href="#toggle-button">Toggle buttons</a> fade their hover and selected colors, like buttons, also in a <a href="#toggle-group">group</a>.`,
    `Themes can shrink a <a href="#toggle-button">toggle button</a> while it's pressed with <code>--ui-state-active-scale</code>, except in a group.`,
  ],
  tooltip: [
    `Themes can set <a href="#api"><code>--ui-tooltip-font-size</code></a>, as the material and shadcn themes do.`,
    `Themes can set <a href="#api"><code>--ui-tooltip-bg-color</code></a>, <code>--ui-tooltip-text-color</code>, <code>--ui-tooltip-border-width</code> (which also outlines the arrow), <code>--ui-tooltip-padding-block</code>, <code>--ui-tooltip-padding-inline</code> and <code>--ui-tooltip-offset</code>, as the brutalist theme does.`,
    {
      ...slots(
        `Breaking: <code>Tooltip</code> no longer renders <code>.ui-anchor</code>. Style <a href="#basics"><code>.ui-tooltip</code></a> instead.`,
      ),
      html: `Breaking: <code>.ui-anchor</code> is no longer needed on <a href="#basics"><code>.ui-tooltip</code></a>, which <code>anchor.css</code> positions itself.`,
    },
    {
      ...slots(
        `Breaking: the floating content is <a href="#api"><code>.ui-floating</code></a> instead of <code>.ui-anchor-floating</code>.`,
      ),
      html: `Breaking: the floating content is <a href="#api"><code>.ui-floating</code></a> instead of <code>.ui-anchor-floating</code>.`,
    },
    slots(
      `Breaking: <a href="#api"><code>TooltipContent</code></a> replaces <code>label</code> and the <code>content</code> slot.`,
    ),
    slots(
      `Breaking: the <a href="#api"><code>id</code></a> goes on <code>TooltipContent</code>, which requires it.`,
    ),
    slots(
      `Breaking: no <code>&lt;span interestfor&gt;</code> around the trigger. Put <code>interestfor</code> with the <code>TooltipContent</code> <code>id</code> on the <a href="#basics">trigger</a>.`,
    ),
    `The <a href="#arrow">arrow</a> points at the trigger in every position, also after a flip.`,
    `Breaking: <code>--_tooltip-bg</code> and <code>--_tooltip-color</code> are <code>--_bg-color</code> and <code>--_text-color</code>, and <code>--_tooltip-offset</code> is <code>--_offset</code> (<a href="#under-the-hood">Under the hood</a>).`,
    `<code>--_duration</code> and <code>--_ease</code> set the transition duration and easing (<a href="#under-the-hood">Under the hood</a>).`,
    `Corners never get rounder than <a href="#api"><code>--ui-radius</code></a>, so <code>0</code> squares them.`,
    `<a href="#api"><code>--_max-inline-size</code></a> sets the maximum width.`,
    {
      ...slots(
        `Breaking: <code>alignment</code> is <a href="#position"><code>positionArea</code></a>.`,
      ),
      html: `Breaking: <code>.ui-with-arrow</code> is <a href="#arrow"><code>.ui-arrow</code></a>.`,
    },
    `<a href="#text-only">Tooltip text</a> uses <code>--ui-line-height-tight</code> (1.25), shared with card captions and keyboard hints.`,
    `The tooltip sits on <a href="#api"><code>--ui-surface-inverse</code></a> with <code>--ui-on-inverse</code> text, like <code>kbd</code>.`,
    `Styles use logical properties only, so the <a href="#basics">layout</a> follows the writing mode. Horizontal left-to-right rendering is unchanged.`,
    components(
      `A <code>TooltipContent</code> without an <code>id</code> warns in development, since its trigger points at it with <code>interestfor</code> (<a href="#basics">Basics</a>).`,
    ),
    `In browsers without interest invokers, the compat layer shows the tooltip while its trigger is hovered or has keyboard focus (<a href="#accessibility">Accessibility</a>).`,
    `A <a href="#basics">tooltip</a> scales in as it fades and closes with <code>--ui-ease-exit</code>, like a menu. One with an <a href="#arrow">arrow</a> only fades.`,
    `Themes can make a tooltip without an arrow spring open with <a href="#api"><code>--ui-ease-move</code></a>.`,
  ],
  typography: [
    `Themes can set <a href="#api"><code>--ui-code-text-color</code></a> for inline code, as the bootstrap theme does, and <code>--ui-font-family-kbd</code> for keys, as the shadcn theme does. Themes can set <code>--ui-link-hover-text-color</code> for hovered links, as the govuk theme does.`,
    `Themes can style <a href="#inline-text-elements"><code>kbd</code></a> with <code>--ui-kbd-bg-color</code>, <code>--ui-kbd-text-color</code>, <code>--ui-kbd-border-color</code>, <code>--ui-kbd-font-size</code> and <code>--ui-kbd-font-weight</code>, apart from <code>var</code>, as the brutalist theme does. Its font follows <code>--ui-font-family-code-inline</code>.`,
    `A <a href="#severity">severity class</a> on <code>.ui-p</code>, <code>.ui-caption</code> or <code>.ui-overline</code> colors the text in that tone, and <a href="#tabular-numbers"><code>.ui-tabular-nums</code></a> lines numbers up.`,
    `<a href="#heading-group">Overlines</a> read <code>--ui-text-subtle</code>, so a theme's secondary text color reaches them.`,
    `<a href="#inline-text-elements"><code>kbd</code> and <code>var</code></a> sit on <code>--ui-surface-inverse</code> with <code>--ui-on-inverse</code> text, like tooltips.`,
    `<a href="#rich-text-showcase">Inline <code>code</code></a> reads <code>--ui-code-bg-color</code>, and themes can give it a border with <code>--ui-code-border-color</code> and a font of its own with <code>--ui-font-family-code-inline</code>, code blocks read <code>--ui-code-block-bg-color</code> and <code>--ui-code-block-text-color</code>, and <code>del</code>, <code>ins</code> and <code>abbr</code> read <code>--ui-critical-text</code>, <code>--ui-success-text</code> and <code>--ui-info</code>.`,
    `Breaking: <a href="#inline-text-elements"><code>del</code>, <code>ins</code>, <code>abbr</code> and <code>dfn</code></a> and their classes are no longer severity scopes, so content inside them keeps the page palette.`,
    `<a href="#inline-text-elements">Inline <code>code</code>, <code>kbd</code>, <code>mark</code> and <code>var</code></a> are rounded with <code>--ui-radius-small</code>, and the <a href="#blockquote">blockquote</a> bar and table rules follow <code>--ui-border-width-large</code>.`,
    `<a href="#variants">Text sizes</a> follow the type tokens <code>--ui-font-size-caption</code>, <code>--ui-font-size-small</code>, <code>--ui-font-size-body</code> and <code>--ui-font-size-large</code> on the <code>--ui-font-size-100</code> to <code>900</code> scale, with <code>--ui-line-height-*</code> and <code>--ui-letter-spacing-*</code> tokens for the rest, so a theme reshapes the type in a few lines.`,
    `<a href="#variants">All text sizes</a> multiply by <code>--ui-font-scale</code>, <code>1</code> by default, on the page or a <code>.ui-scope</code>.`,
    `<a href="#classless">Rich text</a> spacing comes from one flow space, with more room above headings than below. Themes set it with <code>--ui-rich-text-flow-gap</code>, space headings with <code>--ui-rich-text-heading-margin-block-start</code> and <code>--ui-rich-text-heading-margin-block-end</code>, and loosen prose with <code>--ui-rich-text-line-height</code>.`,
    `Breaking: <a href="#variants">heading sizes</a> changed. Sizes and line heights snap to <code>--ui-rhythm-step</code>, <code>h1</code> to <code>h4</code> grow together over one viewport window (<code>--ui-fluid-min-inline-size</code> to <code>--ui-fluid-max-inline-size</code>, with <code>progress()</code>), and the heading scale no longer inverts on narrow screens.`,
    `Breaking: <a href="#classless">rich text</a> only styles headings without a class, like lists. Add a <code>.ui-h1</code>–<code>.ui-h6</code> class to a heading that has another class.`,
    `<a href="#rich-text-showcase">Rich text</a> styles tables, which scroll sideways in narrow columns, <code>hr</code> and task lists.`,
    `Breaking: <a href="#classless">rich text</a> sits in the <code>components.prose</code> layer, below components, so components inside prose keep their own styles. If you declare the layer order yourself, add <code>components.prose</code> before <code>components.root</code>.`,
    `<a href="#rich-text-showcase">Rich text</a> headings, <code>pre</code> and <code>small</code> scale with the surrounding font size, and so does <a href="#inline-text-elements"><code>.ui-small</code></a>.`,
    `Rich text <code>var</code> is monospace, like <a href="#inline-text-elements"><code>.ui-var</code></a>.`,
    `<a href="#link">Links</a> are documented, and get a thicker underline on hover.`,
    `<a href="#variants">Captions</a> read <code>--ui-text-subtle</code>, so a theme's secondary text color reaches them, and have a line height of <code>--ui-line-height-compact</code> (1.5) instead of 1.6.`,
    `Headings read <a href="#api"><code>--ui-font-family-heading</code></a>, and code, <code>kbd</code>, <code>samp</code> and <code>.ui-var</code> read <code>--ui-font-family-code</code>. Rich text padding and gaps read the <code>--ui-space-*</code> scale; its margins come from the flow space.`,
    `<a href="#link">Links</a> read <code>--ui-primary-text</code>, which keeps 4.5:1 on every surface, in a List too.`,
    `<a href="#link">Links</a> and <a href="#inline-text-elements">underlined text</a> read <code>--ui-underline-offset</code>, <code>--ui-underline-offset-small</code> and <code>--ui-underline-hover-thickness</code>.`,
    `Themes can set <a href="#link"><code>--ui-underline-thickness</code></a> for the underline of links at rest, as the brutalist theme does.`,
    `<a href="#link">Rich text links</a> are styled by <code>link.css</code>, with one rule for <code>.ui-link</code> and classless links. Install it next to <code>typography.css</code>.`,
    `Borders read <a href="#api"><code>--ui-border-width</code></a> instead of <code>--border-size-1</code>.`,
    `<a href="#link">Links</a> only show hover styles on devices that can hover, so they no longer stick after a tap.`,
    `Styles use logical properties only, so the <a href="#classless">layout</a> follows the writing mode. Horizontal left-to-right rendering is unchanged.`,
    `<a href="#rich-text-showcase">Rich text</a> with tables and code blocks scrolls with <code>overflow-inline</code> and <code>overflow-block</code>, so it follows the writing mode. Browsers older than Chrome 135, Firefox 69 and Safari 26 ignore them, and <code>compat.css</code> scrolls the tables and code blocks through <code>overflow-x</code> there.`,
    `<a href="#icon"><code>.ui-icon</code></a> sizes an <code>svg</code> to <code>--ui-icon-size</code>, with <code>.ui-small</code> and <code>.ui-large</code>.`,
    `<a href="#swatch"><code>.ui-swatch</code></a> is a small dot for a color legend, painted by a severity class or <code>--_swatch-bg-color</code>.`,
    `<a href="#link">Links</a> fade to their hover and focus color.`,
    `Themes can set <a href="#link"><code>--ui-link-focus: highlight</code></a> to fill a focused link with the focus color and draw a bar under it instead of the ring, like GOV.UK.`,
    `<a href="#rich-text-showcase">Rich text</a> list gutters are measured in <code>ch</code>, so two-digit markers fit and ordered lists widen them for longer numbers, also with <code>start</code>. Bulleted and numbered list text starts at the same position.`,
    `<code>sup</code> and <code>sub</code> are <code>0.75em</code> in rich text and in <a href="#inline-text-elements"><code>.ui-sup</code> and <code>.ui-sub</code></a>, and no longer change the line height.`,
    `<a href="#rich-text-showcase">Rich text</a> figure captions read <code>--ui-text-subtle</code> and are start-aligned under quotes, code blocks and tables.`,
  ],
} satisfies Record<string, Note[]>

/**
 * The New and Updated components on the components page. The New badge in the
 * sidebar is off until the next minor or patch release. A slug is in the set
 * when the unreleased version adds the component (`carousel`, `layout`,
 * `menu`), or changes how it looks with no props or modifier classes set, so an
 * existing page renders differently without a code change: its surface, shape,
 * layout or type scale (`accordion` is `plain` with a chevron, `button` icon
 * padding, `card` actions at the end, `tabs` a segmented control, `typography`
 * heading sizes). Renames, new props, token rewiring and fixes stay out,
 * however many notes they add.
 */
export const highlighted = new Set<string>([
  "accordion",
  "breadcrumb",
  "button",
  "card",
  "carousel",
  "combobox",
  "control-group",
  "copy",
  "field",
  "file-upload",
  "layout",
  "menu",
  "message",
  "meter",
  "number-field",
  "one-time-code",
  "popover",
  "rating",
  "stat",
  "stepper",
  "tabs",
  "timeline",
  "toast",
  "typography",
] satisfies (keyof typeof whatsNew)[])

export const added = new Set<string>([
  "breadcrumb",
  "carousel",
  "combobox",
  "copy",
  "field",
  "file-upload",
  "layout",
  "menu",
  "message",
  "meter",
  "number-field",
  "one-time-code",
  "popover",
  "rating",
  "stat",
  "stepper",
  "timeline",
  "toast",
] satisfies (keyof typeof whatsNew)[])

export const notesFor = (notes: Note[], framework: FrameworkId) =>
  notes
    .map((note) =>
      typeof note === "string" ? note : (note[framework] ?? note.default),
    )
    .filter((note) => note !== undefined)

export function whatsNewFor(framework: FrameworkId, slug: string) {
  return notesFor(whatsNew[slug as keyof typeof whatsNew] ?? [], framework)
}

export function isWhatsNewHighlighted(framework: FrameworkId, slug: string) {
  return highlighted.has(slug) && whatsNewFor(framework, slug).length > 0
}
