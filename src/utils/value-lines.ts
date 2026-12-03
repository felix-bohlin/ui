const WIDTH = 34

type Line = { depth: number; text: string }

const split = (text: string, separator: string) => {
  const parts = [""]
  let depth = 0
  for (const char of text) {
    if (char === "(") depth++
    if (char === ")") depth--
    if (depth === 0 && char === separator) parts.push("")
    else parts[parts.length - 1] += char
  }
  return parts.map((part) => part.trim()).filter(Boolean)
}

const call = (text: string) => {
  const name = text.match(/^[\w-]+(?=\()/)?.[0]
  if (!name || !text.endsWith(")")) return undefined
  let depth = 0
  for (let index = name.length; index < text.length - 1; index++) {
    if (text[index] === "(") depth++
    if (text[index] === ")" && --depth === 0) return undefined
  }
  return { inner: text.slice(name.length + 1, -1).trim(), name }
}

const pack = (words: string[], depth: number) =>
  words.reduce<Line[]>((lines, word) => {
    const last = lines.at(-1)
    return last && depth * 2 + last.text.length + 1 + word.length <= WIDTH
      ? [...lines.slice(0, -1), { depth, text: `${last.text} ${word}` }]
      : [...lines, { depth, text: word }]
  }, [])

const format = (text: string, depth: number): Line[] => {
  if (depth * 2 + text.length <= WIDTH) return [{ depth, text }]
  const items = split(text, ",")
  if (items.length > 1)
    return items.flatMap((item, index) => {
      const lines = format(item, depth)
      if (index === items.length - 1) return lines
      const last = lines.at(-1)!
      return [...lines.slice(0, -1), { ...last, text: `${last.text},` }]
    })
  const fn = call(text)
  if (fn)
    return [
      { depth, text: `${fn.name}(` },
      ...format(fn.inner, depth + 1),
      { depth, text: ")" },
    ]
  return pack(split(text, " "), depth)
}

export const valueLines = (value: string) =>
  format(
    value
      .replace(/\(\s+/g, "(")
      .replace(/\s+\)/g, ")")
      .replace(/\s+/g, " ")
      .trim(),
    0,
  )

export const separator = (lines: Line[], index: number) =>
  index > 0 &&
  !lines[index - 1].text.endsWith("(") &&
  !lines[index].text.startsWith(")")
    ? " "
    : ""
