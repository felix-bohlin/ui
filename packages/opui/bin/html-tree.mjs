// @ts-check
import { createRequire } from "node:module"

/**
 * @typedef {import("parse5").DefaultTreeAdapterMap} Tree
 * @typedef {Tree["element"]} Element
 */

const require = createRequire(import.meta.url)

/** @type {typeof import("parse5").parse | undefined} */
let parse

const parser = () => {
  if (!parse) {
    try {
      ;({ parse } = /** @type {typeof import("parse5")} */ (require("parse5")))
    } catch (error) {
      const failure = /** @type {NodeJS.ErrnoException | undefined} */ (error)
      if (
        failure?.code !== "MODULE_NOT_FOUND" ||
        !/'parse5'/.test(failure.message)
      ) {
        throw error
      }
      throw Object.assign(
        new Error(
          "checkHtml reads HTML with parse5. Install it with npm install --save-dev parse5.",
          { cause: error },
        ),
        { code: "ERR_MODULE_NOT_FOUND" },
      )
    }
  }
  return parse
}

/** @param {string} html */
export const parseHtml = (html) =>
  parser()(html, { sourceCodeLocationInfo: true })

/**
 * @param {Element | undefined} element
 * @param {string} name
 */
export const attribute = (element, name) =>
  element?.attrs.find((attr) => attr.name === name)?.value

/** @param {Tree["parentNode"]} node */
export const children = (node) =>
  (node.childNodes ?? []).filter((child) => "tagName" in child)

/**
 * @param {Element} element
 * @param {string} name
 */
export const hasClass = (element, name) =>
  (attribute(element, "class") ?? "").split(/\s+/).includes(name)
