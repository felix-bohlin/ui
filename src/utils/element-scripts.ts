import { catalog } from "../component-api/catalog.glob"
import { componentSources } from "./component-imports"

export const scripts = [
  {
    does: "Counts the characters left, in a Field",
    file: "elements/character-count.js",
    href: "/components/field#character-count",
    label: "Character count",
    without: "no count",
  },
  {
    does: "Closes a menu on a click on a link, submit or reset item",
    file: "elements/menu.js",
    href: "/components/menu#basics",
    label: "Close on click",
    without: "no closing from link or submit items",
  },
  {
    does: "Closes open menus and `[data-close-on-navigate]` drawers when the page navigates",
    file: "elements/close-on-navigate.js",
    href: "/components/drawer#navigation",
    label: "Close on navigate",
    without: "no closing on navigation",
  },
  {
    does: "Filters a field's suggestions into a listbox as you type",
    file: "elements/combobox.js",
    href: "/components/combobox",
    label: "Combobox",
    without: "the browser's own suggestions",
  },
  {
    does: "Copies text or a field's value",
    file: "elements/copy.js",
    href: "/components/copy",
    label: "Copy",
    without: "no copy button",
  },
  {
    does: "Hides a callout with its close button",
    file: "elements/callout.js",
    href: "/components/callout#dismissible",
    label: "Dismissible callout",
    without: "no close button",
  },
  {
    does: "Fires `select` for picked and dropped files, `remove` for a file's remove button and `reject` for files it left out",
    file: "elements/file-upload.js",
    href: "/components/file-upload",
    label: "File upload",
    without: "picked files aren't listed",
  },
  {
    does: "Sets `indeterminate` from `data-indeterminate`",
    file: "elements/checkbox.js",
    href: "/components/checkbox#indeterminate",
    label: "Indeterminate checkbox",
    without: "no indeterminate state",
  },
  {
    does: "Shows and hides the password",
    file: "elements/password-toggle.js",
    href: "/components/text-field#password-toggle",
    label: "Password toggle",
    without: "no show password button",
  },
  {
    does: "Asks your server before a reaction changes",
    file: "elements/reactions.js",
    href: "/components/message#saving-reactions",
    label: "Reactions",
    without: "pills toggle without asking your server",
  },
  {
    does: "Checks or clears a group of checkboxes from one",
    file: "elements/select-all.js",
    href: "/components/checkbox#select-all",
    label: "Select all",
    without: "select all does nothing",
  },
  {
    does: "Sorts the rows by a column",
    file: "elements/sortable-table.js",
    href: "/components/table#sorting",
    label: "Sortable table",
    without: "no sorting",
  },
  {
    does: "Steps a number input's value with its button",
    file: "elements/step-button.js",
    href: "/components/number-field",
    label: "Step button",
    without: "no step buttons",
  },
  {
    does: "Closes a drawer at the top or bottom when it's swiped toward its edge",
    file: "elements/drawer-swipe.js",
    href: "/components/drawer#swipe-to-close",
    label: "Swipe to close",
    without: "no swipe to close",
  },
  {
    does: "Shows toasts and dismisses them",
    file: "elements/toaster.js",
    href: "/components/toast",
    label: "Toast",
    without: "no toasts",
  },
]

export const pageScripts = (page: string) => {
  const sources = componentSources("astro", catalog.importsOf(page, "astro"))
  const loaded = new Set(sources.map(({ title }) => title))
  return scripts
    .filter(({ file }) => loaded.has(file))
    .toSorted((a, b) => a.file.localeCompare(b.file))
}
