export declare class ComboboxElement extends HTMLElement {
  readonly input: HTMLInputElement | null
  readonly listbox: HTMLElement | null
}

declare global {
  interface HTMLElementTagNameMap {
    "opui-combobox": ComboboxElement
  }
}
