import { expect, test } from "vitest"
import {
  articleToMarkdown,
  parseHtml,
} from "../../src/integrations/html-to-markdown.mjs"

const markdown = (html: string) =>
  articleToMarkdown(
    parseHtml(`<main id="main-content"><article>${html}</article></main>`),
    {
      rewriteHref: (href) => href,
    },
  )

test("parses without source positions, which take seconds on a long one-line page", () => {
  const tree = parseHtml("<p>One</p>")
  expect(JSON.stringify(tree)).toContain('"One"')
  expect(JSON.stringify(tree)).not.toContain('"position"')
})

test("keeps the label of an icon with role img and drops other icons", async () => {
  expect(
    await markdown(
      '<p>Server <svg role="img" aria-label="Yes"><path /></svg> <svg aria-hidden="true"><path /></svg></p>',
    ),
  ).toBe("Server Yes")
})

test("keeps the first file of a code group without tabs", async () => {
  expect(
    await markdown(
      '<div class="code-group"><div class="code-files"><div class="file"><div class="code-block" data-language="css"><pre><code>a {}</code></pre></div></div><div class="file" hidden><div class="code-block" data-language="css"><pre><code>b {}</code></pre></div></div></div></div>',
    ),
  ).toBe("```css\na {}\n```")
})

test("keeps the file name of a code block as a comment in its language", async () => {
  const block = (lang: string, code: string) =>
    `<div class="code-block" data-language="${lang}"><div class="code-header"><span class="code-title">file.${lang}</span></div><pre><code>${code}</code></pre></div>`
  expect(await markdown(block("css", "a {}"))).toBe(
    "```css\n/* file.css */\na {}\n```",
  )
  expect(await markdown(block("html", "&lt;p&gt;&lt;/p&gt;"))).toBe(
    "```html\n<!-- file.html -->\n<p></p>\n```",
  )
  expect(await markdown(block("sh", "ls"))).toBe("```sh\n# file.sh\nls\n```")
  expect(await markdown(block("ts", "let a"))).toBe(
    "```ts\n// file.ts\nlet a\n```",
  )
  expect(await markdown(block("astro", "---\nlet a\n---"))).toBe(
    "```astro\n---\n// file.astro\nlet a\n---\n```",
  )
  expect(await markdown(block("html", "---\nlayout: a\n---"))).toBe(
    "```html\n---\n# file.html\nlayout: a\n---\n```",
  )
})

test("writes a list in a table cell inline, since a cell holds one line", async () => {
  expect(
    await markdown(
      '<table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>a</td><td><ul>\n<li> <a href="/x">X</a> </li>\n<li>Y</li>\n</ul></td></tr></tbody></table>',
    ),
  ).toBe("| A | B          |\n| - | ---------- |\n| a | [X](/x), Y |")
})

test("leaves out the label a docs table cell folds under", async () => {
  expect(
    await markdown(
      '<table><thead><tr><th>Prop</th><th>Description</th></tr></thead><tbody><tr><td>size</td><td data-fold><details class="docs-table-fold"><summary>Description</summary> The size of the element. </details></td></tr></tbody></table>',
    ),
  ).toContain("| size | The size of the element. |")
})

test("keeps the tables of an API section that the page renders on demand", async () => {
  expect(
    await markdown(
      '<section class="api-section" id="button"><h2>Button</h2><template class="api-section-tables"><table><thead><tr><th>Prop</th></tr></thead><tbody><tr><td>size</td></tr></tbody></table></template></section>',
    ),
  ).toBe("## Button\n\n| Prop |\n| ---- |\n| size |")
})

test("drops the summary of the Usage accordion, which repeats the section heading", async () => {
  expect(
    await markdown(
      '<section id="usage"><h2>Usage</h2><details class="ui-accordion component-usage"><summary><span>Usage <span>When to use it, and what to use instead</span></span></summary><div class="ui-content"><h3>When to use</h3><ul><li>A value.</li></ul></div></details></section>',
    ),
  ).toBe("## Usage\n\n### When to use\n\n- A value.")
})

test("leaves out the playground, which is all controls", async () => {
  expect(
    await markdown(
      '<section class="component-playground" id="playground"><h2>Playground</h2><div>Save</div></section><p>a</p>',
    ),
  ).toBe("a")
})
