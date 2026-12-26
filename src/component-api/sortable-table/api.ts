import { elementNotes } from "../frameworks.ts"
import type { ComponentApi } from "../types"

const sortNote =
  "The element moves the rows only with `reorder`, so leave it off for rows the framework renders from data, and sort the data in the `sort` event instead."

const sortEvent =
  "Called when a header sorts, before `aria-sort` changes and, with `reorder`, the rows move, with the column index, the direction and the header in `event.detail`. `preventDefault()` keeps the rows where they are."

const element = elementNotes("sortable-table.js", sortNote)

export default {
  component: "SortableTable",
  css: ["sortable-table"],
  elements: [
    {
      members: [
        {
          description:
            "Fires when a header sorts, before `aria-sort` changes and, with `reorder`, the rows move, with the column index, the direction and the header in `event.detail`. It bubbles, and `preventDefault()` keeps the rows where they are.",
          kind: "event",
          name: "sort",
        },
        {
          description:
            'Sorts by the column of `header`, in `direction` (`"ascending"` or `"descending"`), or else the other way from its `aria-sort`, ascending first. It fires `sort`, sets `aria-sort`, moves the rows if the element has `reorder`, and announces the order. Where the rows slide, in Chromium, they move in the next frame, once the view transition has captured them.',
          kind: "method",
          name: "sort(header, direction)",
        },
        {
          description: "The `<table>` inside, or `null`. Read-only.",
          kind: "property",
          name: "table",
        },
      ],
      tag: "opui-sortable-table",
    },
  ],
  notes: {
    ...element,
    html: 'Wrap the table in `<opui-sortable-table class="ui-sortable-table">`, add `data-sort` to each sortable header with a `<button type="button">` around its label, and import `opui-css/elements/sortable-table.js`. Add `reorder` to move the rows, by the `data-sort-value` of each cell, or else its text. Without it, sort the rows in the `sort` event.',
  },
  options: [
    {
      description: sortEvent,
      frameworks: ["vue"],
      prop: "@sort",
    },
    {
      attribute: "[ascending-label]",
      default: '"{column}, sorted ascending"',
      description:
        "What a sort in ascending order announces, with `{column}` where the header's label goes.",
      group: "Ascending label",
      prop: "ascendingLabel",
    },
    {
      attribute: "[descending-label]",
      default: '"{column}, sorted descending"',
      description:
        "What a sort in descending order announces, with `{column}` where the header's label goes.",
      group: "Descending label",
      prop: "descendingLabel",
    },
    {
      description: sortEvent,
      frameworks: ["svelte"],
      prop: "onsort",
    },
    {
      description: sortEvent,
      frameworks: ["react", "solid"],
      prop: "onSort",
    },
    {
      attribute: "[reorder]",
      default: "false",
      description:
        "Moves the body rows into the sorted order, by a cell's `data-sort-value`, or else its text. Without it the rows stay where they are, and the `sort` event sorts the data they render from.",
      group: "Reorder",
      prop: "reorder",
    },
  ],
  page: "table",
  parts: [
    {
      code: "th[data-sort] > button",
      component: "TableHeaderCell",
      description:
        "The button around a sortable header's label. A press sorts by its column, ascending first, and sets `aria-sort` on the header.",
      selector: "th[data-sort] > button",
    },
  ],
  root: {
    description:
      'The `<opui-sortable-table>` custom element, `display: block`, around the table. It announces the new order in its `role="status"` child, or one it adds, and with `reorder` moves the body rows. In Chromium the rows slide to their new places, unless `--ui-motion` is 0 or the table has more than 100 rows. While it has `data-hydrating`, which the React, Solid, Svelte and Vue components render until they hydrate, header clicks do nothing.',
    selector: "opui-sortable-table.ui-sortable-table",
  },
  slots: [
    {
      description: "The `Table`.",
      name: "default",
    },
  ],
  source: "SortableTable",
} satisfies ComponentApi
