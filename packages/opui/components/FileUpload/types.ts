import type {
  AddDetail,
  RejectDetail,
  RejectedFile,
  RemoveDetail,
  RetryDetail,
} from "../../elements/file-upload.js"

export type FileUploadItem = {
  description?: string
  label: string
  preview?: string
  progress?: number
  retry?: boolean
  state: "complete" | "error" | "queued" | "uploading"
  value: string
}

export type Props = {
  accept?: string
  description?: string
  disabled?: boolean
  items?: FileUploadItem[]
  label: string
  multiple?: boolean
  name?: string
  progressLabel?: string
  removeLabel?: string
  retryLabel?: string
  status?: string
}

export type Events = {
  add: CustomEvent<AddDetail>
  reject: CustomEvent<RejectDetail>
  remove: CustomEvent<RemoveDetail>
  retry: CustomEvent<RetryDetail>
}

export type { AddDetail, RejectDetail, RejectedFile, RemoveDetail, RetryDetail }
