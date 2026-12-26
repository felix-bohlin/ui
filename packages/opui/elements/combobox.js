import { ariaDisabled } from "./internal/field-part.js"
import { removeOnNullish } from "./internal/nullish.js"

const Base = globalThis.HTMLElement ?? class {}

const OPTION = '[role="option"]'
const WIRED = ["aria-autocomplete", "aria-controls", "aria-expanded", "role"]

const valueOf = (option) => option.dataset.value ?? option.textContent.trim()

function setValue(input, value) {
  const { HTMLInputElement } = input.ownerDocument.defaultView
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(
    input,
    value,
  )
}

export class ComboboxElement extends Base {
  #active = null
  #activeValue
  #controller
  #input
  #listId
  #observer
  #suggesting = false

  get input() {
    return this.closest(".ui-field")?.querySelector("input") ?? null
  }

  get listbox() {
    return this.querySelector(':scope > [role="listbox"]')
  }

  connectedCallback() {
    this.#controller = new AbortController()
    const { signal } = this.#controller
    const root = this.getRootNode()
    root.addEventListener("click", (event) => this.#click(event), { signal })
    root.addEventListener("focusin", (event) => this.#focusin(event), {
      signal,
    })
    root.addEventListener("focusout", (event) => this.#focusout(event), {
      signal,
    })
    root.addEventListener("input", (event) => this.#typed(event), { signal })
    root.addEventListener("keydown", (event) => this.#keydown(event), {
      signal,
    })
    this.addEventListener("mousedown", (event) => this.#mousedown(event), {
      signal,
    })
    this.#observer = new MutationObserver(() => this.#refresh())
    const listbox = this.listbox
    if (listbox) {
      this.#observer.observe(listbox, {
        attributeFilter: ["data-value"],
        characterData: true,
        childList: true,
        subtree: true,
      })
    }
    const input = this.input
    if (input && input === root.activeElement) this.#wire(input)
  }

  disconnectedCallback() {
    this.#controller?.abort()
    this.#observer?.disconnect()
    this.#unwire()
  }

  #datalist() {
    return this.querySelector(":scope > datalist")
  }

  #options() {
    return [...(this.listbox?.querySelectorAll(`:scope > ${OPTION}`) ?? [])]
  }

  #isOpen() {
    return Boolean(this.listbox?.matches(":popover-open"))
  }

  #wire(input) {
    if (this.#input === input) return
    this.#unwire()
    const listbox = this.listbox
    if (!input || !listbox) return
    this.#input = input
    const datalist = this.#datalist()
    if (datalist?.id && input.getAttribute("list") === datalist.id) {
      this.#listId = datalist.id
      datalist.removeAttribute("id")
    }
    input.setAttribute("role", "combobox")
    input.setAttribute("aria-autocomplete", "list")
    input.setAttribute("aria-controls", listbox.id)
    input.setAttribute("aria-expanded", "false")
  }

  #unwire() {
    const input = this.#input
    if (!input) return
    this.#hide()
    for (const name of WIRED) input.removeAttribute(name)
    if (this.#listId) this.#datalist()?.setAttribute("id", this.#listId)
    this.#listId = undefined
    this.#input = undefined
  }

  #filter() {
    const query = this.#input?.value.trim().toLowerCase() ?? ""
    let matches = false
    for (const option of this.#options()) {
      const match =
        option.textContent.toLowerCase().includes(query) ||
        (option.dataset.value ?? "").toLowerCase().includes(query)
      if (option.hidden === match) option.hidden = !match
      matches ||= match
    }
    if (this.#active && (this.#active.hidden || !this.#active.isConnected)) {
      this.#activate(null)
    }
    return matches
  }

  #show() {
    const input = this.#input
    const listbox = this.listbox
    if (!input || !listbox || input.readOnly || ariaDisabled(input)) {
      return false
    }
    if (!this.#filter()) {
      this.#collapse()
      return false
    }
    if (!this.#isOpen()) listbox.showPopover()
    input.setAttribute("aria-expanded", "true")
    return true
  }

  #collapse() {
    this.#activate(null)
    if (this.#isOpen()) this.listbox.hidePopover()
    this.#input?.setAttribute("aria-expanded", "false")
  }

  #hide() {
    this.#suggesting = false
    this.#collapse()
  }

  #activate(option) {
    if (this.#active === option) return
    this.#active?.setAttribute("aria-selected", "false")
    this.#active = option
    this.#activeValue = option ? valueOf(option) : undefined
    if (!option) {
      this.#input?.removeAttribute("aria-activedescendant")
      return
    }
    option.setAttribute("aria-selected", "true")
    this.#input?.setAttribute("aria-activedescendant", option.id)
    option.scrollIntoView({ block: "nearest" })
  }

  #move(step) {
    const visible = this.#options().filter((option) => !option.hidden)
    if (visible.length === 0) return
    const index = visible.indexOf(this.#active)
    const next =
      index === -1
        ? step > 0
          ? 0
          : visible.length - 1
        : (index + step + visible.length) % visible.length
    this.#activate(visible[next])
  }

  #pick(option) {
    const input = this.#input
    if (!input || input.readOnly || ariaDisabled(input)) return
    const value = valueOf(option)
    this.#hide()
    setValue(input, value)
    input.dispatchEvent(new Event("input", { bubbles: true }))
    input.dispatchEvent(new Event("change", { bubbles: true }))
  }

  #follow() {
    if (!this.#active) return
    const options = this.#options()
    const same = (option) => valueOf(option) === this.#activeValue
    this.#activate(
      options.includes(this.#active) && same(this.#active)
        ? this.#active
        : (options.find(same) ?? null),
    )
  }

  #refresh() {
    this.#follow()
    if (this.#suggesting || this.#isOpen()) this.#show()
  }

  #click(event) {
    const input = this.#input
    if (!input) return
    if (event.target === input) {
      if (!this.#isOpen()) this.#show()
      return
    }
    const option = event.target.closest?.(OPTION)
    if (option && !option.hidden && this.listbox?.contains(option)) {
      this.#pick(option)
    }
  }

  #focusin(event) {
    const input = this.input
    if (input && event.target === input) this.#wire(input)
  }

  #focusout(event) {
    if (this.#input && event.target === this.#input) this.#hide()
  }

  #keydown(event) {
    const input = this.#input
    if (!input || event.target !== input || event.isComposing) return
    if (event.ctrlKey || event.metaKey) return
    const open = this.#isOpen()
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (!open && !this.#show()) return
      this.#move(event.key === "ArrowDown" ? 1 : -1)
    } else if (event.key === "Enter" && open) {
      if (this.#active) {
        event.preventDefault()
        this.#pick(this.#active)
      } else this.#hide()
    } else if (event.key === "Escape" && open) {
      event.preventDefault()
      this.#hide()
    }
  }

  #mousedown(event) {
    if (this.listbox?.contains(event.target)) event.preventDefault()
  }

  #typed(event) {
    if (!this.#input || event.target !== this.#input || !event.isTrusted) {
      return
    }
    this.#suggesting = true
    this.#show()
  }
}

if (globalThis.customElements && !customElements.get("opui-combobox")) {
  removeOnNullish(ComboboxElement)
  customElements.define("opui-combobox", ComboboxElement)
}
