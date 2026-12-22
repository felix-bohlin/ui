import { removeOnNullish } from "./internal/nullish.js"
import { watchProperty } from "./internal/watch-property.js"

const Base = globalThis.HTMLElement ?? class {}

const CHECKBOX = 'input[type="checkbox"]'

export class SelectAllElement extends Base {
  #applying = false
  #controller
  #observer
  #scheduled = false
  #watched = new Map()

  get control() {
    return this.querySelector(`${CHECKBOX}[data-select-all]`)
  }

  get items() {
    return [...this.querySelectorAll(CHECKBOX)].filter(
      (input) =>
        !input.hasAttribute("data-select-all") && !input.matches(":disabled"),
    )
  }

  connectedCallback() {
    this.#controller = new AbortController()
    const { signal } = this.#controller
    this.addEventListener("change", (event) => this.#change(event), {
      signal,
    })
    this.ownerDocument.addEventListener(
      "reset",
      (event) => {
        if (event.target === this.control?.form) setTimeout(() => this.sync())
      },
      { signal },
    )
    this.#observer = new MutationObserver(() => this.#watch())
    this.#observer.observe(this, {
      attributeFilter: ["checked", "data-select-all", "disabled"],
      childList: true,
      subtree: true,
    })
    this.#watch()
    queueMicrotask(() => this.sync())
  }

  disconnectedCallback() {
    this.#controller?.abort()
    this.#observer?.disconnect()
    for (const unwatch of this.#watched.values()) unwatch()
    this.#watched.clear()
  }

  sync() {
    const control = this.control
    if (!control || this.#applying) return
    const items = this.items
    const checked = items.filter((input) => input.checked).length
    control.checked = items.length > 0 && checked === items.length
    control.indeterminate = checked > 0 && checked < items.length
  }

  #schedule() {
    if (this.#scheduled) return
    this.#scheduled = true
    queueMicrotask(() => {
      this.#scheduled = false
      this.sync()
    })
  }

  #watch() {
    const inputs = new Set(
      [...this.querySelectorAll(CHECKBOX)].filter(
        (input) => !input.hasAttribute("data-select-all"),
      ),
    )
    for (const [input, unwatch] of this.#watched) {
      if (inputs.has(input)) continue
      unwatch()
      this.#watched.delete(input)
    }
    for (const input of inputs) {
      if (this.#watched.has(input)) continue
      this.#watched.set(
        input,
        watchProperty(input, "checked", () => this.#schedule()),
      )
    }
    this.sync()
  }

  #change(event) {
    if (this.#applying) return
    const control = this.control
    if (control && event.target === control) {
      this.#applying = true
      for (const input of this.items) {
        if (input.checked !== control.checked) input.click()
      }
      this.#applying = false
    }
    this.sync()
  }
}

if (globalThis.customElements && !customElements.get("opui-select-all")) {
  removeOnNullish(SelectAllElement)
  customElements.define("opui-select-all", SelectAllElement)
}
