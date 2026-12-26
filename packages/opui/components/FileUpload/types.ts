import type {
  AddDetail,
  RejectDetail,
  RejectedFile,
  RemoveDetail,
  RetryDetail,
} from "../../elements/file-upload.js"

export type FileUploadItem = {
  description?: string | undefined
  label: string
  preview?: string | undefined
  progress?: number | undefined
  retry?: boolean | undefined
  state: "complete" | "error" | "queued" | "uploading"
  value: string
}

export type Props = {
  accept?: string | undefined
  description?: string | undefined
  disabled?: boolean | undefined
  items?: FileUploadItem[] | undefined
  label: string
  multiple?: boolean | undefined
  name?: string | undefined
  progressLabel?: string | undefined
  removeLabel?: string | undefined
  retryLabel?: string | undefined
  status?: string | undefined
}

export type Events = {
  add: CustomEvent<AddDetail>
  reject: CustomEvent<RejectDetail>
  remove: CustomEvent<RemoveDetail>
  retry: CustomEvent<RetryDetail>
}

export type { AddDetail, RejectDetail, RejectedFile, RemoveDetail, RetryDetail }
