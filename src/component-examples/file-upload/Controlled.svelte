<script lang="ts">
  import { FileUpload, type FileUploadItem } from "opui-css/svelte"

  let items = $state<FileUploadItem[]>([])
  let status = $state("")
  const failing = new Set<string>()
  const uploads = new Map<string, ReturnType<typeof setInterval>>()
  let count = 0

  $effect(() => () => uploads.forEach((timer) => clearInterval(timer)))

  const upload = (file: File, value: string) => {
    const item = items.find((item) => item.value === value)
    if (!item) return
    item.description = undefined
    item.progress = 0
    item.retry = false
    item.state = "uploading"
    uploads.set(
      value,
      setInterval(() => {
        const item = items.find((item) => item.value === value)
        if (!item) return
        item.progress = (item.progress ?? 0) + 0.1
        if (item.progress >= 0.5 && failing.has(value)) {
          failing.delete(value)
          clearInterval(uploads.get(value))
          item.description = "The connection dropped."
          item.retry = true
          item.state = "error"
          status = `${file.name} didn't upload.`
          return
        }
        if (item.progress < 1) return
        item.state = "complete"
        clearInterval(uploads.get(value))
        status = `${file.name} is uploaded.`
      }, 400),
    )
  }
</script>

<FileUpload
  accept="image/*"
  description="Or drop them here. Nothing leaves your browser."
  id="file-upload-controlled-1"
  {items}
  label="Choose photos"
  multiple
  name="photos"
  onadd={(event) => {
    const { files, values } = event.detail
    files.forEach((file, index) => {
      const value = values[index]
      if (value === undefined) return
      items.push({
        label: file.name,
        preview: URL.createObjectURL(file),
        state: "queued",
        value,
      })
      if (++count === 2) failing.add(value)
      upload(file, value)
    })
  }}
  onreject={(event) => {
    status = event.detail.rejected
      .map(({ file }) => `${file.name} isn't a photo.`)
      .join(" ")
  }}
  onremove={(event) => {
    const { value } = event.detail
    clearInterval(uploads.get(value))
    failing.delete(value)
    URL.revokeObjectURL(
      items.find((item) => item.value === value)?.preview ?? "",
    )
    items = items.filter((item) => item.value !== value)
  }}
  onretry={(event) => {
    const { file, value } = event.detail
    if (file) upload(file, value)
  }}
  {status}
/>
