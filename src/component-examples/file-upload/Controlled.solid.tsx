/** @jsxImportSource @solidjs/web */
import { createSignal, onCleanup } from "solid-js"
import { FileUpload, type FileUploadItem } from "opui-css/solid"

export default function Controlled() {
  const [items, setItems] = createSignal<FileUploadItem[]>([])
  const [status, setStatus] = createSignal("")
  const failing = new Set<string>()
  const uploads = new Map<string, ReturnType<typeof setInterval>>()
  let count = 0

  onCleanup(() => uploads.forEach((timer) => clearInterval(timer)))

  const update = (value: string, change: Partial<FileUploadItem>) =>
    setItems((items) =>
      items.map((item) =>
        item.value === value ? { ...item, ...change } : item,
      ),
    )

  const upload = (file: File, value: string) => {
    let progress = 0
    update(value, {
      description: undefined,
      progress,
      retry: false,
      state: "uploading",
    })
    uploads.set(
      value,
      setInterval(() => {
        progress += 0.1
        if (progress >= 0.5 && failing.has(value)) {
          failing.delete(value)
          clearInterval(uploads.get(value))
          update(value, {
            description: "The connection dropped.",
            retry: true,
            state: "error",
          })
          setStatus(`${file.name} didn't upload.`)
          return
        }
        const done = progress >= 1
        update(value, { progress, state: done ? "complete" : "uploading" })
        if (!done) return
        clearInterval(uploads.get(value))
        setStatus(`${file.name} is uploaded.`)
      }, 400),
    )
  }

  return (
    <FileUpload
      accept="image/*"
      description="Or drop them here. Nothing leaves your browser."
      id="file-upload-controlled-1"
      items={items()}
      label="Choose photos"
      multiple
      name="photos"
      onAdd={(event) => {
        const { files, values } = event.detail
        files.forEach((file, index) => {
          const value = values[index]
          if (value === undefined) return
          setItems((items) => [
            ...items,
            {
              label: file.name,
              preview: URL.createObjectURL(file),
              state: "queued",
              value,
            },
          ])
          if (++count === 2) failing.add(value)
          upload(file, value)
        })
      }}
      onReject={(event) =>
        setStatus(
          event.detail.rejected
            .map(({ file }) => `${file.name} isn't a photo.`)
            .join(" "),
        )
      }
      onRemove={(event) => {
        const { value } = event.detail
        clearInterval(uploads.get(value))
        failing.delete(value)
        URL.revokeObjectURL(
          items().find((item) => item.value === value)?.preview ?? "",
        )
        setItems((items) => items.filter((item) => item.value !== value))
      }}
      onRetry={(event) => {
        const { file, value } = event.detail
        if (file) upload(file, value)
      }}
      status={status()}
    />
  )
}
