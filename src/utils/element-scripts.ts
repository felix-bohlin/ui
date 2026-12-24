import { catalog } from "../component-api/catalog.glob"
import { componentSources } from "./component-imports"

export const scripts = [
  {
    does: "Counts the characters left, in a Field",
    file: "elements/character-count.js",
    href: "/components/field#character-count",
    label: "Character count",
    tip: "Counts the characters left.",
  },
  {
    does: "Closes a menu on a click on a link, submit or reset item, and returns focus to a submenu's item after Esc",
    file: "elements/menu.js",
    href: "/components/menu#basics",
    label: "Close on click",
    tip: "Closes the menu when you pick a link or submit button.",
  },
  {
    does: "Closes open menus and `[data-close-on-navigate]` drawers when the page navigates",
    file: "elements/close-on-navigate.js",
    href: "/components/drawer#navigation",
    label: "Close on navigate",
    tip: "Closes menus and drawers when the page changes.",
  },
  {
    does: "Filters a field's suggestions into a listbox as you type",
    file: "elements/combobox.js",
    href: "/components/combobox",
    label: "Combobox",
    tip: "Filters suggestions as you type. Without JavaScript, the browser lists them instead.",
  },
  {
    does: "Copies text or a field's value",
    file: "elements/copy.js",
    href: "/components/copy",
    label: "Copy",
    tip: "Copies the text.",
  },
  {
    does: "Hides a callout with its close button",
    file: "elements/callout.js",
    href: "/components/callout#dismissible",
    label: "Dismissible callout",
    tip: "Lets you dismiss the callout.",
  },
  {
    does: "Fires `add` for picked and dropped files, `reject` for files it left out and `remove` for a file's remove button",
    file: "elements/file-upload.js",
    href: "/components/file-upload",
    label: "File upload",
    tip: "Lists the files you pick.",
  },
  {
    does: "Sets `indeterminate` from `data-indeterminate`",
    file: "elements/checkbox.js",
    href: "/components/checkbox#indeterminate",
    label: "Indeterminate checkbox",
    tip: "Shows a checkbox as partly checked.",
  },
  {
    does: "Shows and hides the password",
    file: "elements/password-toggle.js",
    href: "/components/text-field#password-toggle",
    label: "Password toggle",
    tip: "Shows and hides the password.",
  },
  {
    does: "Asks your server before a reaction changes",
    file: "elements/reactions.js",
    href: "/components/message#saving-reactions",
    label: "Reactions",
    tip: "Asks your server before a reaction changes.",
  },
  {
    does: "Checks or clears a group of checkboxes from one",
    file: "elements/select-all.js",
    href: "/components/checkbox#select-all",
    label: "Select all",
    tip: "Checks or clears a group from one checkbox.",
  },
  {
    does: "Sorts a table by a column",
    file: "elements/sortable-table.js",
    href: "/components/table#sorting",
    label: "Sortable table",
    tip: "Sorts a table by a column.",
  },
  {
    does: "Steps a number input's value with its button",
    file: "elements/step-button.js",
    href: "/components/number-field",
    label: "Step button",
    tip: "Steps the number with the buttons.",
  },
  {
    does: "Closes a drawer at the top or bottom when it's swiped toward its edge",
    file: "elements/drawer-swipe.js",
    href: "/components/drawer#swipe-to-close",
    label: "Swipe to close",
    tip: "Lets you swipe the drawer closed.",
  },
  {
    does: "Shows toasts and dismisses them",
    file: "elements/toaster.js",
    href: "/components/toast",
    label: "Toast",
    tip: "Shows the toasts.",
  },
]

export const pageScripts = (page: string) => {
  const sources = componentSources("astro", catalog.importsOf(page, "astro"))
  const loaded = new Set(sources.map(({ title }) => title))
  return scripts
    .filter(({ file }) => loaded.has(file))
    .toSorted((a, b) => a.file.localeCompare(b.file))
}
