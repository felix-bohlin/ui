// @ts-check
import { readdirSync, readFileSync } from "node:fs"
import { attribute, children, hasClass, parseHtml } from "./html-tree.mjs"

/**
 * @typedef {import("./html-tree.mjs").Element} Element
 * @typedef {import("./html-tree.mjs").Tree} Tree
 */

const elementsDir = new URL("../elements/", import.meta.url)

/** @type {Map<string, string> | undefined} */
let customElements

const definedIn = () =>
  (customElements ??= new Map(
    readdirSync(elementsDir)
      .filter((file) => file.endsWith(".js"))
      .flatMap((file) =>
        [
          ...readFileSync(new URL(file, elementsDir), "utf8").matchAll(
            /\bcustomElements\.define\(\s*"([^"]+)"/g,
          ),
        ].map(([, tag]) => /** @type {const} */ ([tag, file])),
      ),
  ))

/** @param {Element} element */
const isDrawer = (element) =>
  element.tagName === "dialog" && hasClass(element, "ui-drawer")

/** @param {Element} element */
const isSubmenu = (element) => {
  const { parentNode: row } = element
  if (!hasClass(element, "ui-menu") || !isMenuItem(element)) return false
  const siblings = children(/** @type {Element} */ (row))
  return siblings[siblings.indexOf(element) - 1]?.tagName === "button"
}

/** @param {Element} element */
const isMenuItem = ({ parentNode: row }) =>
  !!row &&
  "tagName" in row &&
  row.tagName === "li" &&
  !!row.parentNode &&
  "tagName" in row.parentNode &&
  hasClass(row.parentNode, "ui-menu")

/** @type {{ because: string, file: string, needs: (element: Element) => boolean }[]} */
const HOOKS = [
  {
    because: "a checkbox with data-indeterminate",
    file: "checkbox.js",
    needs: (element) =>
      element.tagName === "input" &&
      attribute(element, "type")?.toLowerCase() === "checkbox" &&
      attribute(element, "data-indeterminate") !== undefined,
  },
  {
    because: "a drawer with data-close-on-navigate",
    file: "close-on-navigate.js",
    needs: (element) =>
      isDrawer(element) &&
      attribute(element, "data-close-on-navigate") !== undefined,
  },
  {
    because: "a drawer at the top or bottom",
    file: "drawer-swipe.js",
    needs: (element) =>
      isDrawer(element) &&
      (hasClass(element, "ui-block-start") ||
        hasClass(element, "ui-block-end")) &&
      attribute(element, "closedby")?.toLowerCase() !== "none",
  },
  {
    because: "a link or a submit or reset button in a menu",
    file: "menu.js",
    needs: (element) =>
      isMenuItem(element) &&
      attribute(element, "data-keep-open") === undefined &&
      ((element.tagName === "a" && attribute(element, "href") !== undefined) ||
        (element.tagName === "button" &&
          ["reset", "submit"].includes(
            attribute(element, "type")?.toLowerCase() ?? "",
          ))),
  },
  {
    because: "a submenu",
    file: "menu.js",
    needs: isSubmenu,
  },
]

/**
 * @param {Tree["parentNode"]} node
 * @returns {Element[]}
 */
const elementsIn = (node) =>
  children("content" in node ? node.content : node).flatMap((child) => [
    child,
    ...elementsIn(child),
  ])

/** @param {string} html */
export const neededModules = (html) => {
  /** @type {Map<string, string>} */
  const needed = new Map()
  for (const element of elementsIn(parseHtml(html))) {
    const file = definedIn().get(element.tagName)
    if (file) needed.set(file, `<${element.tagName}>`)
    for (const { because, file, needs } of HOOKS) {
      if (needs(element)) needed.set(file, because)
    }
  }
  return [...needed]
    .map(([file, because]) => ({
      because,
      module: `opui-css/elements/${file}`,
    }))
    .toSorted((a, b) => a.module.localeCompare(b.module))
}
