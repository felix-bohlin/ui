import { removeOnNullish } from "./internal/nullish.js"

const Base = globalThis.HTMLElement ?? class {}

const DURATION = 5000
const LIMIT = 3
const MAX_TIMEOUT = 2 ** 31 - 1
const SEVERITIES = new Set([
  "critical",
  "info",
  "neutral",
  "success",
  "warning",
])
const SVG = "http://www.w3.org/2000/svg"

export class ToasterElement extends Base {
  #controller
  #focused = false
  #hovered = false
  #leaving = new Map()
  #lines = new Map()
  #origin = null
  #timers = new Map()

  get alert() {
    return this.querySelector(':scope > [role="alert"]')
  }

  get list() {
    return this.querySelector(":scope > ol")
  }

  get status() {
    return this.querySelector(':scope > [role="status"]')
  }

  connectedCallback() {
    this.#controller = new AbortController()
    const { signal } = this.#controller
    this.addEventListener(
      "command",
      (event) => {
        if (
          event.command !== "--toast" ||
          this.hasAttribute("data-hydrating")
        ) {
          return
        }
        const { toast, toastSeverity } = event.source?.dataset ?? {}
        if (toast) this.show(toast, { severity: toastSeverity })
      },
      { capture: true, signal },
    )
    this.addEventListener(
      "click",
      (event) => {
        if (this.hasAttribute("data-hydrating")) return
        const item = event.target.closest?.("li")
        if (item && event.target.closest("button") && !event.defaultPrevented) {
          this.dismiss(item)
        }
      },
      { signal },
    )
    this.addEventListener(
      "keydown",
      (event) => {
        if (this.hasAttribute("data-hydrating")) return
        const item = event.target.closest?.("li")
        if (event.key === "Escape" && item && this.list?.contains(item)) {
          this.dismiss(item)
        }
      },
      { signal },
    )
    this.addEventListener(
      "focusin",
      (event) => {
        const list = this.list
        if (!list?.contains(event.target)) return
        if (!list.contains(event.relatedTarget)) {
          this.#origin = event.relatedTarget
        }
        this.#focused = true
        this.#pause()
      },
      { signal },
    )
    this.addEventListener(
      "focusout",
      (event) => {
        const list = this.list
        if (!list?.contains(event.target)) return
        if (list.contains(event.relatedTarget)) return
        this.#focused = false
        this.#resume()
      },
      { signal },
    )
    this.addEventListener(
      "pointerenter",
      (event) => {
        if (event.target !== this.list) return
        this.#hovered = true
        this.#pause()
      },
      { capture: true, signal },
    )
    this.addEventListener(
      "pointerleave",
      (event) => {
        if (event.target !== this.list) return
        this.#hovered = false
        this.#resume()
      },
      { capture: true, signal },
    )
    this.ownerDocument.addEventListener(
      "close",
      (event) => {
        const dialog = event.target
        if (dialog.contains?.(this) && dialog.matches("dialog:not([open])")) {
          this.#moveOut()
        }
      },
      { capture: true, signal },
    )
    const list = this.list
    if (list?.children.length && !list.matches(":popover-open")) {
      list.showPopover?.()
    }
    this.#resume()
  }

  disconnectedCallback() {
    this.#controller?.abort()
    this.#focused = false
    this.#hovered = false
    this.#pause()
    for (const [line, id] of this.#lines) {
      clearTimeout(id)
      line.remove()
    }
    this.#lines.clear()
  }

  show(message, { action, duration, severity } = {}) {
    const list = this.list
    if (!list) return null
    this.#warnInert()
    const item = this.ownerDocument.createElement("li")
    item.className = SEVERITIES.has(severity)
      ? `ui-callout ui-${severity}`
      : "ui-callout"
    const content = this.ownerDocument.createElement("div")
    content.className = "ui-content"
    const text = this.ownerDocument.createElement("p")
    text.textContent = message
    content.append(text)
    const icon = this.#icon(severity)
    if (icon) item.append(icon)
    item.append(content)
    if (action?.label) item.append(this.#actionButton(action))
    item.append(this.#closeButton())
    list.append(item)
    if (!list.matches(":popover-open")) list.showPopover?.()
    this.#limit(list)
    const line = this.#announce(message, severity)
    const set = this.getAttribute("duration")?.trim()
    const base = set && !Number.isNaN(Number(set)) ? Number(set) : DURATION
    const time = duration ?? (action?.label ? base * 2 : base)
    this.#timers.set(item, {
      id: undefined,
      line,
      remaining: time,
      severity,
      start: 0,
    })
    if (!this.#focused && !this.#hovered) this.#start(item)
    return item
  }

  dismiss(item) {
    const toaster = item?.closest("opui-toaster")
    if (toaster instanceof ToasterElement && toaster !== this) {
      return toaster.dismiss(item)
    }
    const list = this.list
    if (this.#leaving.has(item)) return this.#leaving.get(item)
    if (!list || !list.contains(item)) return Promise.resolve()
    clearTimeout(this.#timers.get(item)?.id)
    this.#timers.delete(item)
    const focused = item.contains(this.ownerDocument.activeElement)
    const staying = [...list.children].filter(
      (child) => child !== item && !this.#leaving.has(child),
    )
    const next =
      staying.find(
        (child) =>
          item.compareDocumentPosition(child) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ) ?? staying.at(-1)
    item.inert = true
    if (focused) {
      const target = next?.querySelector("button") ?? this.#origin
      if (target?.isConnected) target.focus()
    }
    if (!staying.length) {
      this.#focused = false
      this.#hovered = false
      this.#origin = null
    }
    const left = Promise.allSettled(
      item.getAnimations().map((animation) => animation.finished),
    ).then(() => {
      this.#leaving.delete(item)
      item.remove()
      if (!list.children.length && list.matches(":popover-open")) {
        list.hidePopover()
      }
    })
    this.#leaving.set(item, left)
    const event = new Event("dismiss", { bubbles: true })
    item.dispatchEvent(event)
    return left
  }

  #warnInert() {
    if (
      !this.closest("dialog:modal") &&
      this.ownerDocument.querySelector("dialog:modal")
    ) {
      console.warn(
        `<opui-toaster id="${this.id}">: a modal dialog is open, so this toast is inert and screen readers don't announce it. Put a toaster inside the dialog.`,
      )
    }
  }

  #moveOut() {
    const list = this.list
    const toaster = shownToaster()
    if (!list || !this.#timers.size) return
    if (!(toaster instanceof ToasterElement) || !toaster.list) return
    toaster.#warnInert()
    this.#pause()
    for (const [item, timer] of this.#timers) {
      toaster.list.append(item)
      toaster.#timers.set(item, timer)
      if (this.#lines.has(timer.line)) {
        const message = timer.line.textContent
        this.#removeLine(timer.line)
        timer.line = toaster.#announce(message, timer.severity)
      }
    }
    this.#timers.clear()
    this.#focused = false
    this.#hovered = false
    this.#origin = null
    if (!list.children.length && list.matches(":popover-open")) {
      list.hidePopover()
    }
    if (!toaster.list.matches(":popover-open")) toaster.list.showPopover?.()
    toaster.#limit(toaster.list)
    toaster.#resume()
  }

  #limit(list) {
    const limit = Number(this.getAttribute("limit")) || LIMIT
    const staying = [...list.children].filter(
      (child) => !this.#leaving.has(child),
    )
    for (const child of staying.slice(0, -limit)) {
      if (!child.contains(this.ownerDocument.activeElement)) this.dismiss(child)
    }
  }

  #announce(message, severity) {
    const region = (severity === "critical" && this.alert) || this.status
    if (!region) return
    const line = this.ownerDocument.createElement("p")
    line.textContent = message
    region.append(line)
    this.#lines.set(
      line,
      setTimeout(() => this.#removeLine(line), DURATION),
    )
    return line
  }

  #removeLine(line) {
    clearTimeout(this.#lines.get(line))
    this.#lines.delete(line)
    line.remove()
  }

  #icon(severity) {
    if (!SEVERITIES.has(severity) || severity === "neutral") return null
    return this.#svg()
  }

  #actionButton({ label, onClick }) {
    const button = this.ownerDocument.createElement("button")
    button.type = "button"
    button.className = "ui-button ui-small"
    button.textContent = label
    if (onClick) button.addEventListener("click", onClick)
    return button
  }

  #closeButton() {
    const button = this.ownerDocument.createElement("button")
    button.type = "button"
    button.className = "ui-button ui-round ui-small"
    button.setAttribute(
      "aria-label",
      this.getAttribute("close-label") ?? "Close",
    )
    button.append(this.#svg())
    return button
  }

  #svg() {
    const svg = this.ownerDocument.createElementNS(SVG, "svg")
    svg.setAttribute("aria-hidden", "true")
    svg.setAttribute("width", "32")
    svg.setAttribute("height", "32")
    return svg
  }

  #pause() {
    for (const timer of this.#timers.values()) {
      if (timer.id === undefined) continue
      clearTimeout(timer.id)
      timer.id = undefined
      timer.remaining -= performance.now() - timer.start
    }
  }

  #resume() {
    if (this.#focused || this.#hovered) return
    for (const item of this.#timers.keys()) this.#start(item)
  }

  #start(item) {
    const timer = this.#timers.get(item)
    if (!timer || timer.id !== undefined || timer.remaining === Infinity) return
    timer.start = performance.now()
    timer.id = setTimeout(
      () => this.dismiss(item),
      Math.min(MAX_TIMEOUT, Math.max(0, timer.remaining)),
    )
  }
}

function shownToaster() {
  const modal =
    document.activeElement?.closest("dialog:modal") ??
    document.querySelector("dialog:modal")
  const shown = (root) =>
    [...(root?.querySelectorAll("opui-toaster") ?? [])].find(
      (toaster) => !toaster.closest("dialog:not([open])"),
    )
  return shown(modal) ?? shown(document)
}

export function toast(message, { toaster, ...options } = {}) {
  const element =
    typeof toaster === "string"
      ? document.getElementById(toaster)
      : (toaster ?? shownToaster() ?? document.querySelector("opui-toaster"))
  if (!(element instanceof ToasterElement)) {
    console.warn("toast(): no <opui-toaster> on the page")
    return null
  }
  return element.show(message, options)
}

for (const severity of SEVERITIES) {
  toast[severity] = (message, options) =>
    toast(message, { ...options, severity })
}

if (globalThis.customElements && !customElements.get("opui-toaster")) {
  removeOnNullish(ToasterElement)
  customElements.define("opui-toaster", ToasterElement)
}
