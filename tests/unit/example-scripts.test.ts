import { existsSync, readdirSync, readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import { neededModules } from "../../packages/opui/bin/needed-modules.mjs"

const EXAMPLES = "src/component-examples"

const IMPORT = /\bimport\s+(?:[^"';]*?\sfrom\s+)?["']([^"']+)["'];?/g

const scriptsOf = (source: string) =>
  [...source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(
    ([, body]) => body,
  )

const ownCode = (source: string) =>
  scriptsOf(source).some((body) => body.replace(IMPORT, "").trim() !== "")

const problemsOf = ({
  astro,
  html,
  name,
}: {
  astro?: string
  html: string
  name: string
}) => {
  const needed = neededModules(html)
  const imported = new Set(
    scriptsOf(html).flatMap((body) =>
      [...body.matchAll(IMPORT)]
        .map(([, path]) => path)
        .filter((path) => path.startsWith("opui-css/")),
    ),
  )
  return [
    ...needed
      .filter(({ module }) => !imported.has(module))
      .map(
        ({ because, module }) =>
          `${name}.html has ${because} but doesn't import "${module}"`,
      ),
    ...[...imported]
      .filter((path) => !needed.some(({ module }) => module === path))
      .map(
        (path) =>
          `${name}.html imports "${path}" but has no element that needs it`,
      ),
    ...(astro && ownCode(astro) && !ownCode(html)
      ? [
          `${name}.html has no script of its own, while ${name}.astro has one: add the same behavior`,
        ]
      : []),
  ]
}

const examples = readdirSync(EXAMPLES, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap(({ name: component }) =>
    readdirSync(`${EXAMPLES}/${component}`)
      .filter((file) => file.endsWith(".html"))
      .map((file) => `${component}/${file.slice(0, -".html".length)}`),
  )
  .toSorted()

describe("example scripts", () => {
  test("each HTML example imports what its markup needs and runs what its Astro example runs", () => {
    expect(
      examples.flatMap((name) => {
        const astro = `${EXAMPLES}/${name}.astro`
        return problemsOf({
          astro: existsSync(astro) ? readFileSync(astro, "utf8") : undefined,
          html: readFileSync(`${EXAMPLES}/${name}.html`, "utf8"),
          name,
        })
      }),
    ).toEqual([])
  })

  test("flags a missing import, an import without its element and a missing script", () => {
    expect(
      problemsOf({
        html: '<opui-copy class="ui-copy"></opui-copy>',
        name: "a/Missing",
      }),
    ).toEqual([
      'a/Missing.html has <opui-copy> but doesn\'t import "opui-css/elements/copy.js"',
    ])
    expect(
      problemsOf({
        html: '<p></p><script type="module">import { toast } from "opui-css/elements/toaster.js"</script>',
        name: "a/Unused",
      }),
    ).toEqual([
      'a/Unused.html imports "opui-css/elements/toaster.js" but has no element that needs it',
    ])
    expect(
      problemsOf({
        astro: '<p></p><script>document.querySelector("p")?.remove()</script>',
        html: '<p></p><script type="module">import "opui-css/elements/copy.js"</script>',
        name: "a/Script",
      }),
    ).toEqual([
      'a/Script.html imports "opui-css/elements/copy.js" but has no element that needs it',
      "a/Script.html has no script of its own, while a/Script.astro has one: add the same behavior",
    ])
  })
})
