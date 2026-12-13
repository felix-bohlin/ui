export type AddDetail = {
  files: File[]
}

export type RemoveDetail = {
  value: string
}

export declare class FileUploadElement extends HTMLElement {
  readonly input: HTMLInputElement | null
}

declare global {
  interface HTMLElementTagNameMap {
    "opui-file-upload": FileUploadElement
  }
}
