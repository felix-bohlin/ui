# Liquid glass prototype

The page at `/dev/liquid-glass/` (`pnpm dev`) shows the liquid glass example theme, `packages/opui/themes/liquid-glass.css`, on the components that float over content: toolbars, a tab bar, a menu, a tooltip, the select picker and a dialog over a moving scene, and a clear toolbar over album art. Add `?scheme=dark` for dark mode.

## Files

- `lens.ts` builds the refraction: an SVG filter as a `data:` URL that `backdrop-filter: url()` applies. Its displacement map pulls in what lies just beyond each edge over a bezel of fixed pixels, whatever the size of the element, so it needs no markup. The theme holds its output for controls (`lens({ bezel: 10, scale: 24 })`) and for overlays (`lens({ bezel: 20, scale: 64 })`) in `--ui-backdrop-filter-control` and `--ui-backdrop-filter-overlay`, and `tests/unit/liquid-glass.test.ts` fails when they drift apart.

## Findings

- Refraction works in Chromium only. The theme sets the lens in an `@supports` block only Chromium passes, so Firefox and Safari keep the blur and saturation without it: in an engine that can't apply `url()`, the whole `backdrop-filter` value is dropped.
- The lens map places its edges at the default filter region (10% beyond each side), and its corners are square, so on a capsule the refraction follows the box rather than the curve.
- Apple sets white text on its blue, 3.5:1 in light mode and 3.2:1 in dark mode, which axe flags on every page with a filled button, and the example themes add no axe violations. So filled buttons take Apple's higher contrast blue, `oklch(0.573 0.215 260.6)`, with white text at 4.6:1, opaque in both modes, and the rest of the primary keeps the system blue with derived text. With more contrast the primary switches to Apple's higher contrast blues.
- The clear variant is a recipe, not an option: a `.ui-scope` with `.ui-dark` and an `--ui-surface-overlay` of `oklch(0 0 0 / 35%)`, Apple's dimming layer, over bright media.
- Switches take Apple's green through `--ui-switch-accent`, which checkboxes and radios don't read: `oklch(0.73 0.194 147.4)`, `oklch(0.756 0.208 147)` in dark mode, with a white thumb. In light mode the green is 2:1 against the page, like Apple's, and the thumb's position carries the state. With more contrast they take Apple's higher contrast greens, the darker one at 4.1:1 against the page in light mode with a white thumb, and the lighter one in dark mode with a black thumb.
- The severities take Apple's system colors from the Color page of the Human Interface Guidelines (updated December 2025): red for `--ui-critical`, orange for `--ui-warning`, green for `--ui-success` and blue for `--ui-info`, and their increased contrast variants with more contrast. Warnings take orange, not yellow: the library's warning is an orange, and Apple's yellow is 1.35:1 against the page, too faint for a meter bar or a rating star. The library derives the text, fill and invalid colors from them, so they keep their contrast promises.
