# Liquid glass prototype

The page at `/dev/liquid-glass/` (`pnpm dev`) shows the liquid glass example theme, `packages/opui/themes/liquid-glass.css`, on the components that float over content: toolbars, a tab bar, a menu, a tooltip, the select picker and a dialog over a moving scene, and a clear toolbar over album art. Add `?scheme=dark` for dark mode.

## Files

- `lens.ts` builds the refraction: an SVG filter as a `data:` URL that `backdrop-filter: url()` applies. Its displacement map pulls in what lies just beyond each edge over a bezel of fixed pixels, whatever the size of the element, so it needs no markup. The theme holds its output for controls (`lens({ bezel: 10, scale: 24 })`) and for overlays (`lens({ bezel: 20, scale: 64 })`) in `--ui-backdrop-filter-control` and `--ui-backdrop-filter-overlay`, and `tests/unit/liquid-glass.test.ts` fails when they drift apart.

## Findings

- Refraction works in Chromium only. The theme sets the lens in an `@supports` block only Chromium passes, so Firefox and Safari keep the blur and saturation without it: in an engine that can't apply `url()`, the whole `backdrop-filter` value is dropped.
- The lens map places its edges at the default filter region (10% beyond each side), and its corners are square, so on a capsule the refraction follows the box rather than the curve.
- Apple sets white text on its blue, 3.5:1 in light mode and 3.2:1 in dark mode. The theme copies it at normal contrast, as the example themes copy their originals, and with more contrast it switches to Apple's higher contrast blues and lets `theme.base.css` derive the text.
- The clear variant is a recipe, not an option: a `.ui-scope` with `.ui-dark` and an `--ui-surface-overlay` of `oklch(0 0 0 / 35%)`, Apple's dimming layer, over bright media.
- Not matched yet: Apple's green switches, which need a switch accent apart from `--ui-choice-accent`, which checkboxes and radios read too, and its severity colors.
