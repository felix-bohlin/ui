// @ts-check

export const FRAMEWORKS = /** @type {Record<string, string>} */ ({
  astro: "Astro",
  html: "HTML",
  nunjucks: "Nunjucks",
  react: "React",
  solid: "Solid",
  svelte: "Svelte",
  vue: "Vue",
})

const LABEL = `(?:${Object.values(FRAMEWORKS).join("|")})`
const LABELS = `${LABEL}(?:, ${LABEL})*(?: and ${LABEL})?`

const SECTION = new RegExp(`^(#{2,3}) (${LABELS})$`)
const SCOPED_ITEM = new RegExp(`^(- )?(${LABELS}): (.+)$`)
const SCOPED_PROP = new RegExp("^(- `[^`]+`) \\((" + LABELS + ")\\): (.+)$")
const DOCS_LINK = new RegExp(`\\[(${LABEL})\\]\\(([^)]+)\\)`, "g")

const HEADING = /^(#+) /
const FENCE = /^\s*(`{3,})/

/**
 * @param {string} labels
 * @param {string[]} kept
 */
const covers = (labels, kept) =>
  labels.split(/, | and /).some((label) => kept.includes(label))

/**
 * @param {string} markdown
 * @param {string} framework
 * @param {string} file
 */
export const forFramework = (markdown, framework, file) => {
  const label = FRAMEWORKS[framework]
  const guide = file === "getting-started.md"
  const kept = guide ? [label, "HTML"] : [label]
  /** @type {string[]} */
  const lines = []
  let fence = ""
  let skipped = 0
  let continued = false
  for (const line of markdown.split("\n")) {
    const mark = line.match(FENCE)?.[1]
    if (fence || mark) {
      if (!fence) fence = mark ?? ""
      else if (mark && line.trim() === fence) fence = ""
      if (!skipped && !continued) lines.push(line)
      continue
    }
    const level = line.match(HEADING)?.[1].length
    if (level) {
      if (skipped && level > skipped) continue
      const section = line.match(SECTION)
      skipped = section && !covers(section[2], kept) ? level : 0
    }
    if (skipped) continue
    if (continued && /^\s+\S/.test(line)) continue
    continued = false
    if (guide) {
      lines.push(line)
      continue
    }
    const prop = line.match(SCOPED_PROP)
    const item = line.match(SCOPED_ITEM)
    if (prop && !covers(prop[2], kept)) continued = true
    else if (prop) lines.push(`${prop[1]}: ${prop[3]}`)
    else if (item && !covers(item[2], kept)) continued = true
    else if (item) lines.push(`${item[1] ?? ""}${item[3]}`)
    else if (line.startsWith("- Full docs with every example: ")) {
      const link = [...line.matchAll(DOCS_LINK)].find(
        ([, name]) => name === label,
      )
      lines.push(link ? `- Full docs with every example: ${link[2]}` : line)
    } else lines.push(line)
  }
  const text = lines.join("\n").replaceAll(/\n{3,}/g, "\n\n")
  return file === "SKILL.md"
    ? text.replace(
        /^# .+$/m,
        (title) =>
          `${title}\n\nThis copy covers ${label}: its references leave out the sections, props and notes of the other frameworks. After an upgrade, run \`npx opui-css skill --framework ${framework} --force\`.`,
      )
    : text
}
