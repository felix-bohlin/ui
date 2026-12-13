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
