import { readdirSync } from "node:fs"
import { expect, test } from "vitest"
import { pageScripts, scripts } from "../../src/utils/element-scripts"

type Entry = Pick<(typeof scripts)[number], "file" | "href" | "label">

const DATA = "src/utils/element-scripts.ts"

const files = readdirSync("packages/opui/elements")
  .filter((file) => file.endsWith(".js"))
  .map((file) => `elements/${file}`)
  .toSorted()

const listProblems = (files: string[], entries: Omit<Entry, "href">[]) => {
  const labels = entries.map(({ label }) => label)
  return [
    ...files
      .filter((file) => !entries.some((entry) => entry.file === file))
      .map(
        (file) =>
          `${file} has no entry in scripts in ${DATA}: add its label, what it does, the page that documents it and a plain tip for the script chip`,
      ),
    ...entries
      .filter((entry) => !files.includes(entry.file))
      .map(
        (entry) =>
          `${entry.label} in ${DATA} names ${entry.file}, which packages/opui/elements doesn't have: remove the entry`,
      ),
    ...(labels.join("\n") ===
    labels.toSorted((a, b) => a.localeCompare(b)).join("\n")
      ? []
      : [`sort scripts in ${DATA} by label`]),
  ]
}

const linkProblems = (
  entries: Entry[],
  scriptsOf: (page: string) => { file: string }[],
) =>
  entries
    .filter((entry) => {
      const page = entry.href.replace(/^\/components\//, "").replace(/#.*/, "")
      return !scriptsOf(page).some(({ file }) => file === entry.file)
    })
    .map(
      (entry) =>
        `${entry.label} in ${DATA} links to ${entry.href}, whose components don't load ${entry.file}: link the page that documents it`,
    )

test("every script in packages/opui/elements has one entry, sorted by label", () => {
  expect(files.length).toBeGreaterThan(0)
  expect(listProblems(files, scripts)).toEqual([])
  expect(
    listProblems(
      ["elements/a.js", "elements/b.js"],
      [
        { file: "elements/b.js", label: "B" },
        { file: "elements/c.js", label: "A" },
      ],
    ),
  ).toHaveLength(3)
})

test("each script links to a page whose script chip names it", () => {
  expect(linkProblems(scripts, pageScripts)).toEqual([])
  expect(
    linkProblems(
      [
        {
          file: "elements/combobox.js",
          href: "/components/button",
          label: "Combobox",
        },
      ],
      pageScripts,
    ),
  ).toHaveLength(1)
})

test("a page's scripts are the ones its components load", () => {
  const filesOf = (page: string) => pageScripts(page).map(({ file }) => file)
  expect(filesOf("combobox")).toEqual(["elements/combobox.js"])
  expect(filesOf("drawer")).toEqual([
    "elements/close-on-navigate.js",
    "elements/drawer-swipe.js",
  ])
  expect(filesOf("button")).toEqual([])
})
