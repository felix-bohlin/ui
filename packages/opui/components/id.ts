type Locals = { $id?: ((prefix: string) => string) | undefined }

export const counter = () => {
  const counts = new Map<string, number>()
  return (prefix: string) => {
    const count = (counts.get(prefix) ?? 0) + 1
    counts.set(prefix, count)
    return `${prefix}-${count}`
  }
}

export const createId = (locals: Locals) => (locals.$id ??= counter())

export const createIds = (
  locals: Locals,
  prefix: string,
  id?: string | false | null,
) => {
  let base = id === false ? undefined : id
  return (part?: string) => {
    base ||= createId(locals)(prefix)
    return part ? `${base}-${part}` : base
  }
}

export const autoLabelledBy = (
  attrs: { "aria-label"?: unknown; "aria-labelledby"?: unknown },
  id: string,
) => (attrs["aria-label"] || attrs["aria-labelledby"] ? undefined : id)
