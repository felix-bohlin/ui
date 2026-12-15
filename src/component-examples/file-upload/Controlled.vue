<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue"
import {
  type AddDetail,
  FileUpload,
  type FileUploadItem,
  type RejectDetail,
  type RemoveDetail,
  type RetryDetail,
} from "opui-css/vue"

const items = ref<FileUploadItem[]>([])
const status = ref("")
const failing = new Set<string>()
const uploads = new Map<string, ReturnType<typeof setInterval>>()
let count = 0

onBeforeUnmount(() => uploads.forEach((timer) => clearInterval(timer)))

const upload = (file: File, value: string) => {
  const item = items.value.find((item) => item.value === value)
  if (!item) return
  item.description = undefined
  item.progress = 0
  item.retry = false
  item.state = "uploading"
  uploads.set(
    value,
    setInterval(() => {
      const item = items.value.find((item) => item.value === value)
      if (!item) return
      item.progress = (item.progress ?? 0) + 0.1
      if (item.progress >= 0.5 && failing.has(value)) {
        failing.delete(value)
        clearInterval(uploads.get(value))
        item.description = "The connection dropped."
        item.retry = true
        item.state = "error"
        status.value = `${file.name} didn't upload.`
        return
      }
      if (item.progress < 1) return
      item.state = "complete"
      clearInterval(uploads.get(value))
      status.value = `${file.name} is uploaded.`
    }, 400),
  )
}

const add = (event: CustomEvent<AddDetail>) => {
  const { files, values } = event.detail
  files.forEach((file, index) => {
    const value = values[index]
    if (value === undefined) return
    items.value.push({
      label: file.name,
      preview: URL.createObjectURL(file),
      state: "queued",
      value,
    })
    if (++count === 2) failing.add(value)
    upload(file, value)
  })
}

const reject = (event: CustomEvent<RejectDetail>) => {
  status.value = event.detail.rejected
    .map(({ file }) => `${file.name} isn't a photo.`)
    .join(" ")
}

const remove = (event: CustomEvent<RemoveDetail>) => {
  const { value } = event.detail
  clearInterval(uploads.get(value))
  failing.delete(value)
  URL.revokeObjectURL(
    items.value.find((item) => item.value === value)?.preview ?? "",
  )
  items.value = items.value.filter((item) => item.value !== value)
}

const retry = (event: CustomEvent<RetryDetail>) => {
  const { file, value } = event.detail
  if (file) upload(file, value)
}
</script>

<template>
  <FileUpload
    accept="image/*"
    description="Or drop them here. Nothing leaves your browser."
    id="file-upload-controlled-1"
    :items="items"
    label="Choose photos"
    multiple
    name="photos"
    :status="status"
    @add="add"
    @reject="reject"
    @remove="remove"
    @retry="retry"
  />
</template>
