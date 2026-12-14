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

const PARTS = ["start-text", "top", "start", "end", "bottom", "end-text"]

const ROOTS = ["ui-field", "ui-one-time-code"]

const CONTROLS = ["input", "select", "textarea"]

const BUTTONS = ["opui-password-toggle", "opui-step-button"]

const UNREAD = ["button", "output", "script", "style", "template"]

/** @param {Tree["parentNode"]} node */
const children = (node) =>
  (node.childNodes ?? []).filter((child) => "tagName" in child)

/**
 * @param {Tree["parentNode"]} node
 * @returns {Element[]}
 */
const descendants = (node) =>
  children(node).flatMap((child) => [child, ...descendants(child)])

/**
 * @param {Element | undefined} element
 * @param {string} name
 */
const attribute = (element, name) =>
  element?.attrs.find((attr) => attr.name === name)?.value

/**
 * @param {Element} element
 * @param {string} name
 */
const hasClass = (element, name) =>
  (attribute(element, "class") ?? "").split(/\s+/).includes(name)

/**
 * @param {Tree["childNode"]} node
 * @returns {boolean}
 */
const readable = (node) => {
  if (node.nodeName === "#text") {
    return /** @type {Tree["textNode"]} */ (node).value.trim() !== ""
  }
  if (!("tagName" in node) || UNREAD.includes(node.tagName)) return false
  if (
    attribute(node, "aria-hidden") === "true" ||
    attribute(node, "hidden") !== undefined
  ) {
    return false
  }
  if (
    attribute(node, "aria-label")?.trim() ||
    (node.tagName === "img" && attribute(node, "alt")?.trim())
  ) {
    return true
  }
  return node.tagName !== "svg" && node.childNodes.some(readable)
}

/** @param {string[]} tokens */
const listed = (tokens) =>
  tokens.length > 0 ? `"${tokens.join(" ")}"` : "nothing"

/** @param {Element} root */
const fieldProblems = (root) => {
  const where = ROOTS.find((name) => hasClass(root, name))
  const field = children(root).find((child) =>
    hasClass(child, "ui-field-container"),
  )
  const control =
    field && children(field).find((child) => CONTROLS.includes(child.tagName))
  const id = attribute(control, "id")
  if (!field || !control || !id) {
    return [
      `.${where}: no <input>, <select> or <textarea> with an id directly in .ui-field-container`,
    ]
  }
  const problems = []
  const label = children(root).find((child) => child.tagName === "label")
  if (label && attribute(label, "for") !== id) {
    problems.push(
      `#${id}: the label's for is "${attribute(label, "for") ?? ""}", not "${id}"`,
    )
  }
  /** @type {string[]} */
  const silent = []
  const shown = PARTS.flatMap((part) => {
    const element = [...children(root), ...children(field)].find((child) =>
      hasClass(child, `ui-${part}`),
    )
    if (element && !readable(element)) silent.push(part)
    if (!element || !readable(element)) return []
    const partId = attribute(element, "id")
    if (partId !== `${id}-${part}`) {
      problems.push(
        `#${id}: .ui-${part} has the id "${partId ?? ""}", not "${id}-${part}"`,
      )
    }
    return [`${id}-${part}`]
  })
  const described = (attribute(control, "aria-describedby") ?? "")
    .split(/\s+/)
    .filter((token) => token.startsWith(`${id}-`))
  if (described.join(" ") !== shown.join(" ")) {
    const unread = silent.filter((part) => described.includes(`${id}-${part}`))
    problems.push(
      `#${id}: aria-describedby should list ${listed(shown)}, not ${listed(described)}${unread.length > 0 ? `, since ${unread.map((part) => `.ui-${part}`).join(" and ")} has nothing to read, like a lone button or a hidden icon` : ""}`,
    )
  }
  for (const element of descendants(root).filter((child) =>
    BUTTONS.includes(child.tagName),
  )) {
    for (const button of descendants(element).filter(
      (child) => attribute(child, "commandfor") !== undefined,
    )) {
      if (attribute(button, "commandfor") !== id) {
        problems.push(
          `#${id}: the <${element.tagName}> button's commandfor is "${attribute(button, "commandfor")}", not "${id}"`,
        )
      }
    }
  }
  return problems
}

/** @param {Element} button */
const buttonProblems = (button) => {
  const elements = children(button)
  const text = button.childNodes
    .filter((child) => child.nodeName === "#text")
    .map((child) => /** @type {Tree["textNode"]} */ (child).value.trim())
    .filter(Boolean)
    .join(" ")
  if (elements.length !== 1 || elements[0].tagName !== "svg" || !text) {
    return []
  }
  return [
    `.ui-button: "${text}" is bare text beside its only element, an <svg>, so the button takes the icon-only shape without padding. Put the text in a <span class="ui-text">.`,
  ]
}

/** @param {string} html */
export function checkHtml(html) {
  const elements = descendants(parser()(html, { sourceCodeLocationInfo: true }))
  const roots = elements.filter((element) =>
    ROOTS.some((name) => hasClass(element, name)),
  )
  return {
    fields: roots.length,
    problems: elements.flatMap((element) =>
      [
        ...(roots.includes(element) ? fieldProblems(element) : []),
        ...(hasClass(element, "ui-button") ? buttonProblems(element) : []),
      ].map((message) => ({
        line: element.sourceCodeLocation?.startLine ?? 0,
        message,
      })),
    ),
  }
}
