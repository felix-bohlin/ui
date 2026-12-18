import { removeOnNullish } from "./internal/nullish.js"

const Base = globalThis.HTMLElement ?? class {}

const REMOVE = "--remove"
const RETRY = "--retry"
const REMOVE_BUTTON = `[command="${REMOVE}"]`
const ROWS = ":scope > .ui-content > .ui-list > li"

let made = 0
const valueOf = () =>
  `file-${(++made).toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export class FileUploadElement extends Base {
  static observedAttributes = ["data-hydrating"]

  #controller
  #files = new Map()
  #internals
  #listed = new Set()
  #observer
  #pending

  get input() {
    return this.querySelector('input[type="file"]')
  }

  connectedCallback() {
    this.#internals ??= this.attachInternals?.()
    this.#controller = new AbortController()
    const { signal } = this.#controller
    this.addEventListener("change", (event) => this.#change(event), { signal })
    this.addEventListener("command", (event) => this.#command(event), {
      capture: true,
      signal,
    })
    for (const type of ["dragenter", "dragover"]) {
      this.addEventListener(type, (event) => this.#dragOver(event), { signal })
    }
    this.addEventListener("dragleave", (event) => this.#dragLeave(event), {
      signal,
    })
    this.addEventListener("drop", (event) => this.#drop(event), { signal })
    this.#observer = new MutationObserver(() => {
      this.#keep()
      this.#restoreFocus()
    })
    this.#observer.observe(this, { childList: true, subtree: true })
    queueMicrotask(() => this.#take())
  }

  disconnectedCallback() {
    this.#controller?.abort()
    this.#observer?.disconnect()
    this.#pending = undefined
    this.#internals?.states?.delete("drag-over")
  }

  attributeChangedCallback() {
    if (this.isConnected) this.#take()
  }

  #accepts(file, accept) {
    const rules = accept
      .split(",")
      .map((rule) => rule.trim().toLowerCase())
      .filter(Boolean)
    if (rules.length === 0) return true
    const name = file.name.toLowerCase()
    const type = file.type.toLowerCase()
    return rules.some((rule) => {
      if (rule.startsWith(".")) return name.endsWith(rule)
      if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1))
      return type === rule
    })
  }

  #receive(list) {
    const input = this.input
    if (!input) return
    const files = []
    const rejected = []
    for (const file of list ?? []) {
      if (!this.#accepts(file, input.accept)) {
        rejected.push({ file, reason: "accept" })
      } else if (files.length > 0 && !input.multiple) {
        rejected.push({ file, reason: "multiple" })
      } else files.push(file)
    }
    if (files.length > 0) {
      const values = files.map(valueOf)
      values.forEach((value, index) => this.#files.set(value, files[index]))
      this.dispatchEvent(
        new CustomEvent("add", { bubbles: true, detail: { files, values } }),
      )
    }
    if (rejected.length > 0) {
      this.dispatchEvent(
        new CustomEvent("reject", { bubbles: true, detail: { rejected } }),
      )
    }
  }

  #take() {
    const input = this.input
    if (!input?.files?.length || this.hasAttribute("data-hydrating")) return
    const kept = new Set(this.#files.values())
    const files = [...input.files]
    if (files.every((file) => kept.has(file))) return
    this.#receive(files)
    this.#keep()
  }

  #keep() {
    const input = this.input
    if (!input || this.hasAttribute("data-hydrating")) return
    const values = [...this.querySelectorAll(`${ROWS} ${REMOVE_BUTTON}`)].map(
      (button) => button.value,
    )
    for (const value of this.#listed) {
      if (values.includes(value)) continue
      this.#listed.delete(value)
      this.#files.delete(value)
    }
    const files = values.flatMap((value) => {
      const file = this.#files.get(value)
      if (!file) return []
      this.#listed.add(value)
      return [file]
    })
    const current = [...(input.files ?? [])]
    if (
      current.length === files.length &&
      current.every((file, index) => file === files[index])
    ) {
      return
    }
    const transfer = new DataTransfer()
    for (const file of files) transfer.items.add(file)
    input.files = transfer.files
  }

  #change(event) {
    if (event.target === this.input) this.#take()
  }

  #command(event) {
    const { command } = event
    if (
      (command !== REMOVE && command !== RETRY) ||
      this.hasAttribute("data-hydrating")
    ) {
      return
    }
    const button = event.source
    if (!button || !this.contains(button)) return
    const rows = [...this.querySelectorAll(ROWS)]
    const { value } = button
    this.#pending = {
      button,
      count: rows.length,
      index: rows.indexOf(button.closest("li")),
      value,
    }
    this.dispatchEvent(
      command === REMOVE
        ? new CustomEvent("remove", { bubbles: true, detail: { value } })
        : new CustomEvent("retry", {
            bubbles: true,
            detail: { file: this.#files.get(value), value },
          }),
    )
  }

  #restoreFocus() {
    const pending = this.#pending
    if (!pending) return
    const rows = [...this.querySelectorAll(ROWS)]
    if (pending.button.isConnected && rows.length >= pending.count) return
    this.#pending = undefined
    if (pending.button.isConnected) return
    const active = this.ownerDocument.activeElement
    if (active && active !== this.ownerDocument.body) return
    const row =
      rows.find(
        (row) => row.querySelector(REMOVE_BUTTON)?.value === pending.value,
      ) ??
      rows[pending.index] ??
      rows.at(-1)
    const target = row?.querySelector(REMOVE_BUTTON) ?? this.input
    target?.focus()
  }

  #carriesFiles(event) {
    return (
      event.dataTransfer?.types.includes("Files") &&
      this.input &&
      !this.input.matches(":disabled")
    )
  }

  #dragOver(event) {
    if (!this.#carriesFiles(event)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = "copy"
    this.#internals?.states?.add("drag-over")
  }

  #dragLeave(event) {
    if (this.contains(event.relatedTarget)) return
    this.#internals?.states?.delete("drag-over")
  }

  #drop(event) {
    this.#internals?.states?.delete("drag-over")
    if (!this.#carriesFiles(event)) return
    event.preventDefault()
    this.#receive(event.dataTransfer.files)
  }
}

if (globalThis.customElements && !customElements.get("opui-file-upload")) {
  removeOnNullish(FileUploadElement)
  customElements.define("opui-file-upload", FileUploadElement)
}
