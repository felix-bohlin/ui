export type AddDetail = {
  files: File[]
  values: string[]
}

export type RejectDetail = {
  rejected: RejectedFile[]
}

export type RejectedFile = {
  file: File
  reason: "accept" | "multiple"
}

export type RemoveDetail = {
  value: string
}

export type RetryDetail = {
  file?: File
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
