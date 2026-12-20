import { parsePatch } from "diff"
import rehypeStringify from "rehype-stringify"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { unified } from "unified"
import { patchSubject } from "./check"

const markdown = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(rehypeStringify)

export const markdownOf = (text: string) => String(markdown.processSync(text))

const SIGNATURE = /\n-- \n[^\n]*\n*$/

export const commitOf = (patch: string) => {
  const header = patch.slice(0, patch.indexOf("\n---\n"))
  return {
    author: header.match(/^From: (.+?) </m)?.[1],
    body: header.split("\n\n").slice(1).join("\n\n").trim(),
    date: header.match(/^Date: (.+)$/m)?.[1],
    subject: patchSubject(patch),
  }
}

export const diffOf = (patch: string) =>
  parsePatch(patch.replace(SIGNATURE, "\n")).map((file) => {
    const hunks = file.hunks.map((hunk) => {
      let oldLine = hunk.oldStart
      let newLine = hunk.newStart
      return {
        header: `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`,
        lines: hunk.lines
          .filter((line) => !line.startsWith("\\"))
          .map((line) => {
            const text = line.slice(1)
            if (line.startsWith("+"))
              return { kind: "add" as const, new: newLine++, text }
            if (line.startsWith("-"))
              return { kind: "del" as const, old: oldLine++, text }
            return {
              kind: "context" as const,
              new: newLine++,
              old: oldLine++,
              text,
            }
          }),
      }
    })
    const lines = hunks.flatMap((hunk) => hunk.lines)
    return {
      additions: lines.filter((line) => line.kind === "add").length,
      deletions: lines.filter((line) => line.kind === "del").length,
      hunks,
      path: (file.newFileName ?? "").replace(/^b\//, ""),
    }
  })
