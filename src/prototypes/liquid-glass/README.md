# Liquid glass prototype

A first pass at a theme with the glass material of Apple's 26 releases, on the components that float over content. It renders at `/dev/liquid-glass/` with `pnpm dev`. Add `?scheme=dark` for dark mode and `?lens=off` to compare without the refraction.

## Files

- `theme.css` sets only tokens, in the format of the example themes in `packages/opui/themes/`, and passes `npx opui-css check` with no warnings: translucent `--ui-surface-overlay` with a sheen in `--ui-surface-image-raised`, specular rims in `--ui-shadow-overlay` and `--ui-button-shadow`, capsule buttons, a spring `linear()` in `--ui-ease-move` with `--ui-state-active-scale` for the press, Apple's system blue and grays. More contrast and `prefers-reduced-transparency` make the glass opaque.
- `glass.css` holds what no token reaches yet: the `backdrop-filter` of menus, the select picker, elevated dialogs, drawers, toasts and filled and outlined buttons, the rim of outlined buttons, and `.lg-bar`, the glass capsule that groups toolbar and tab bar buttons.
- `lens.ts` builds the refraction: an SVG filter as a `data:` URL that `backdrop-filter: url()` applies. Its displacement map pulls in what lies just beyond each edge over a bezel of fixed pixels, whatever the size of the element, so it needs no markup.

## Findings

- Refraction works in Chromium only. The page sets the lens where `navigator.userAgentData` exists. The Playwright builds of Firefox and WebKit here paint no `backdrop-filter` at all, so it is unknown whether a `url()` they don't support drops the blur with it.
- The lens map places its edges at the default filter region (10% beyond each side), and its corners are square, so on a capsule the refraction follows the box rather than the curve.
- Shipping the theme as a token file needs a token for the backdrop filter of overlays and one for controls, and a border token for outlined buttons apart from `--ui-control-border-color`, which checkboxes and radios read and which has to keep 3:1.
- The library has no toolbar or tab bar: a `.ui-control-group` has no box to put the glass on, and a tab bar item with its icon over its label overrides `--_icon-size`.
- White text on Apple's blue is about 3.6:1, so `--ui-on-primary` derives dark text for the prominent button. Keeping 4.5:1 with white text needs a darker fill.
- As an example theme it also needs its entry in `src/utils/example-theme-notes.ts`, `RECOLORED` in `tests/e2e/themes.spec.ts`, CI baselines, its resolver in `packages/opui/tokens/` and a changelog entry.
