import type { CustomProperties } from "../types"

export default {
  "--_block-room": {
    description:
      "Shadow room on the block axis. `--_shadow-room`, and in `.ui-vertical` the part of it that the peek doesn't give, at most `--_gap` so the next item stays hidden.",
    kind: "output",
  },
  "--_block-size": {
    description: "The height of `.ui-vertical`.",
    kind: "input",
  },
  "--_button-bg-color": {
    description:
      "Background of the scroll buttons. Defaults to `--ui-surface-inverse`. The icon is drawn in its inverse, so keep it very dark or very light.",
    kind: "input",
  },
  "--_button-border-color": {
    description:
      "Border color of the scroll buttons. `--ui-control-border-color-filled` when the theme sets it, otherwise a shade of `--_button-bg-color`.",
    kind: "output",
  },
  "--_button-disabled-border-color": {
    description:
      "Border color of disabled scroll buttons, from `--_button-bg-color`.",
    kind: "output",
  },
  "--_button-disabled-opacity": {
    description:
      "Opacity of disabled scroll buttons. `0` hides them, `.ui-persistent-buttons` sets `1`.",
    kind: "input",
  },
  "--_button-end-flip": {
    description:
      "Mirrors the inline-end button. `1`, or `-1` in right-to-left.",
    kind: "output",
  },
  "--_button-flip": {
    description:
      "Mirrors a scroll button, `1` or `-1`. From `--_button-start-flip` and `--_button-end-flip`.",
    kind: "output",
  },
  "--_button-image": {
    description:
      "Icon of the scroll buttons, pointing forward. Defaults to `--ui-icon-next`. Draw it in black, as icon sets do: the button shows it in the inverse of `--_button-bg-color`. The previous button mirrors it.",
    kind: "input",
  },
  "--_button-image-size": {
    description:
      "The icon size in the scroll buttons. Defaults to `--ui-carousel-button-icon-size`, else `60%`.",
    kind: "input",
  },
  "--_button-inset": {
    description: "Space between the scroll buttons and the carousel edge.",
    kind: "input",
  },
  "--_button-next-label": {
    description:
      "Accessible name of the next button, a CSS string. `nextLabel` sets it.",
    kind: "input",
  },
  "--_button-previous-label": {
    description:
      "Accessible name of the previous button, a CSS string. `previousLabel` sets it.",
    kind: "input",
  },
  "--_button-scale": {
    description: "The current scale of a scroll button. `0.94` while pressed.",
    kind: "output",
  },
  "--_button-shadow": {
    description:
      "Shadow of the scroll buttons. Defaults to `--ui-shadow-overlay`.",
    kind: "input",
  },
  "--_button-size": {
    description:
      "Size of the scroll buttons. Defaults to `--ui-carousel-button-size`, else `--ui-button-size-small`.",
    kind: "input",
  },
  "--_button-start-flip": {
    description:
      "Mirrors the inline-start button. `-1`, or `1` in right-to-left.",
    kind: "output",
  },
  "--_duration": {
    description:
      "Duration of the transitions and focus ring animation, `--ui-duration` times `--_motion`.",
    kind: "output",
  },
  "--_ease": {
    description: "Easing of the transitions. Defaults to `--ui-ease`.",
    kind: "input",
  },
  "--_gap": {
    description: "Space between items.",
    kind: "input",
  },
  "--_inline-room": {
    description:
      "Shadow room on the inline axis. The part of `--_shadow-room` that the peek doesn't give, at most `--_gap` so the next item stays hidden, and all of it in `.ui-vertical`.",
    kind: "output",
  },
  "--_item-size": {
    description:
      "The size of each item, from `--_items-per-view` and `--_gap`.",
    kind: "output",
  },
  "--_items-per-view": {
    description: "Number of items per view.",
    kind: "input",
  },
  "--_marker-bg-color": {
    description: "Fill of the other markers. Defaults to `transparent`.",
    kind: "input",
  },
  "--_marker-border-color": {
    description:
      "Ring of the other markers. Defaults to `--ui-text`, which keeps its contrast against the page in every theme.",
    kind: "input",
  },
  "--_marker-gap": {
    description: "Space between markers.",
    kind: "input",
  },
  "--_marker-group-offset": {
    description:
      "Distance from the items to the markers in either orientation: the `margin-block-start` of `::scroll-marker-group`, and in `.ui-vertical` the room at the inline end of the items and the group's `inset-inline-start`.",
    kind: "input",
  },
  "--_marker-label": {
    description:
      "Accessible name of each marker, CSS strings with `counter(ui-carousel-item)` where the item number goes. `markerLabel` sets it.",
    kind: "input",
  },
  "--_marker-selected-bg-color": {
    description:
      "Fill and ring of the current marker. Defaults to `--ui-selected-strong`.",
    kind: "input",
  },
  "--_marker-selected-padding": {
    description:
      "Inset of the current marker's dot, smaller than the `--ui-space-2` of the other markers, so the current dot is larger. Defaults to `--ui-space-1`.",
    kind: "input",
  },
  "--_marker-size": {
    description:
      "Size of the markers: `--ui-space-6`, and at least `--ui-target-min-size`, so they stay pointer targets in a theme with a smaller spacing scale. The dot sits inside, inset by `--ui-space-2`.",
    kind: "input",
  },
  "--_media-aspect-ratio": {
    description: "Aspect ratio of `img`, `video` and `iframe` in items.",
    kind: "input",
  },
  "--_media-fit": {
    description:
      "How `img`, `video` and `iframe` in items fill their aspect ratio: `cover` crops them, `contain` shows them whole, like photos of mixed orientation in a viewer.",
    kind: "input",
  },
  "--_media-radius": {
    description:
      "Corner radius of `img`, `video` and `iframe` in items. Defaults to `--ui-radius`.",
    kind: "input",
  },
  "--_motion": {
    description:
      "Motion multiplier for the button and marker transitions. `0` turns them off.",
    kind: "input",
  },
  "--_padding-block": {
    description:
      "Block padding of `.ui-vertical`, showing the neighboring items. Set by `.ui-peek`.",
    kind: "input",
  },
  "--_padding-inline": {
    description:
      "The inline padding, showing the neighboring items. Set by `.ui-peek`.",
    kind: "input",
  },
  "--_scale-duration": {
    description:
      "Duration of the scroll buttons' press scale, `--ui-duration-fast` times `--_motion`.",
    kind: "output",
  },
  "--_shadow-room": {
    description:
      "Room around the items for their box shadows, so the scroll container doesn't clip them: padding that a negative margin cancels, so the layout stays the same. On the scroll axis it is capped by `--_block-room` and `--_inline-room`. Defaults to `--ui-space-4`.",

    kind: "input",
  },
  "--_snap-align": {
    description: "Snap alignment of items. `.ui-align-center` sets `center`.",
    kind: "input",
  },
} satisfies CustomProperties
