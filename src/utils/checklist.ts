import {
  parseTodo,
  replyOf,
  slugify,
  splitInlineCode,
  splitLinks,
  type TodoNote,
} from "./todo"

export const stages = [
  { label: "To do", value: "todo" },
  { label: "Follow-up", value: "follow-up" },
  { label: "In progress", value: "doing" },
  { label: "Waiting", value: "waiting" },
  { label: "Done", value: "done" },
  { label: "Skipped", value: "skipped" },
]

const tones = new Map([
  ["Done", "done"],
  ["Drafts", "progress"],
  ["Explained", "progress"],
  ["Fixed", "done"],
  ["Removed", "skipped"],
  ["Skipped", "skipped"],
  ["Started", "progress"],
  ["Still open", "open"],
  ["Update", "progress"],
])

const outcomePattern =
  /^(Done|Drafts|Explained|Fixed|Removed|Skipped|Started|Still open|Update|rc\.\d+)((?: already| in [0-9a-f]{7,40}| with option [A-Z0-9]+| \(\d{4}-\d{2}-\d{2}\))?)(?:: |\.$)(.*)$/s

export const outcomeOf = (text: string) => {
  const match = text.match(outcomePattern)
  if (!match) return
  const [, kind, extra, rest] = match
  return {
    label: `${kind}${extra}`,
    text: rest,
    tone: tones.get(kind) ?? "release",
  }
}

const outcomesOf = (notes: TodoNote[]) =>
  notes.flatMap((note) => {
    if (note.kind !== "item" || note.level) return []
    const outcome = outcomeOf(note.text)
    return outcome ? [outcome] : []
  })

export const openStageOf = (notes: TodoNote[]) => {
  const { state } = replyOf(notes)
  if (state === "waiting") return state
  const last = outcomesOf(notes).at(-1)
  if (last?.tone === "skipped") return "skipped"
  if (state) return state
  return last ? "doing" : "todo"
}

export const linkText = (text: string) =>
  text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")

const reviewPages = ["/dev/checklist/", "/dev/checks/", "/dev/todo/"]

export const pageLinksOf = (texts: string[]) => {
  const links = texts.flatMap((text) =>
    splitInlineCode(text).flatMap((part) =>
      part.code
        ? []
        : splitLinks(part.value).flatMap(({ href, value }) =>
            href?.startsWith("/") &&
            !href.startsWith("//") &&
            !reviewPages.some((page) => href.startsWith(page))
              ? [{ href, label: value }]
              : [],
          ),
    ),
  )
  return links.filter(
    (link, index) =>
      links.findIndex((other) => other.href === link.href) === index,
  )
}

export const previewOf = (
  notes: TodoNote[],
  summary?: string,
): { label?: string; text: string; tone?: string } => {
  const { reply, state } = replyOf(notes)
  if (state === "waiting")
    return { label: "Your reply", text: linkText(reply.join(" ")), tone: "you" }
  if (state === "follow-up")
    return previewOf(
      notes.slice(notes.findLastIndex((note) => note.kind === "comment") + 1),
    )
  const last = outcomesOf(notes).at(-1)
  if (last) return { ...last, text: linkText(last.text) }
  if (summary)
    return { label: undefined, text: linkText(summary), tone: undefined }
  const first = notes.find(
    (note) => note.kind === "item" || note.kind === "text",
  )
  return {
    label: undefined,
    text: first && "text" in first ? linkText(first.text) : "",
    tone: undefined,
  }
}

type Recommendation = { action: string; reason?: string }

export const recommendationOf = (
  item: { notes: TodoNote[]; recommended?: Recommendation },
  replies: string[],
) => {
  if (item.recommended && replies.includes(item.recommended.action))
    return { notes: item.notes, recommended: item.recommended }
  const pattern = new RegExp(
    `^Recommended: (${replies.map(RegExp.escape).join("|")})(?:\\. (.+))?$`,
  )
  let recommended: Recommendation | undefined
  const rest = item.notes.filter((note) => {
    if (recommended || note.kind !== "item" || note.level) return true
    const match = note.text.match(pattern)
    if (!match) return true
    recommended = { action: match[1], reason: match[2] }
    return false
  })
  return { notes: rest, recommended }
}

export const parseChecklist = (source: string, replies: string[] = []) => {
  const { all, intro } = parseTodo(
    source.replaceAll(
      "](../../",
      "](https://github.com/felix-bohlin/ui/blob/main/",
    ),
  )

  const sections = all.map((section) => ({
    id: slugify(section.title),
    items: section.items.map((item) => {
      const { notes, recommended } = recommendationOf(item, replies)
      const openStage = openStageOf(notes)
      return {
        ...item,
        key: slugify(item.text),
        notes,
        openStage,
        pages: pageLinksOf([
          item.text,
          ...notes.flatMap((note) => ("text" in note ? [note.text] : [])),
        ]),
        preview: previewOf(notes, item.summary),
        recommended,
        stage: item.status === "x" ? "done" : openStage,
      }
    }),
    title: section.title,
  }))

  return { intro, sections }
}
