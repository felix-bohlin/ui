import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { pathToFileURL } from "node:url"
import { experimental_AstroContainer as AstroContainer } from "astro/container"
import nunjucks from "nunjucks"
import { parseFragment } from "parse5"
import { act, createElement } from "react"
import { createRoot } from "react-dom/client"
import { describe, expect, test, vi } from "vitest"
import { createRenderer, defineComponent, h, nextTick, ref } from "vue"
import { compileScript, compileTemplate, parse } from "vue/compiler-sfc"
import BooleanSpread from "./fixtures/BooleanSpread.astro"
import EmptyUnknown from "./fixtures/EmptyUnknown.astro"
import UndefinedSpread from "./fixtures/UndefinedSpread.astro"

const fixed = (workaround: string) =>
  `fixed upstream: remove the workaround in ${workaround}, then this entry`

describe("tooling bugs the generator and the components work around", () => {
  test("Astro drops the end tag of <selectedcontent>", async () => {
    const container = await AstroContainer.create()
    expect(
      await container.renderToString(EmptyUnknown),
      fixed(
        "packages/opui/components/SelectButton/SelectButton.astro, which renders <selectedcontent> through the variable tag SelectedContent",
      ),
    ).not.toContain("</selectedcontent>")
  })

  test("Astro lets an undefined spread value remove an attribute set before it on a dynamic tag or a custom element, but not on a static tag", async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(UndefinedSpread)
    const roleOf = (shape: string) =>
      new RegExp(`<[^>]*data-shape="${shape}"[^>]*data-state="set"`).test(html)
    expect(roleOf("static")).toBe(true)
    expect(
      [roleOf("dynamic"), roleOf("custom")],
      fixed(
        "the defined(...) spreads in packages/opui/components/*/*.astro, on a dynamic tag or a custom element after an attribute it sets",
      ),
    ).toEqual([false, false])
  })

  test('Astro writes multiple="true" for a true boolean attribute it doesn\'t list', async () => {
    const container = await AstroContainer.create()
    expect(
      await container.renderToString(BooleanSpread),
      fixed(
        'attributeOf in scripts/example-html.mjs and normalizeAttribute in tests/unit/normalize.ts, which read a boolean attribute with the value "true" as the bare attribute, and BC211 in scripts/component-reader.mjs, which refuses a value bound to such an attribute unless it is undefined when off',
      ),
    ).toContain('multiple="true"')
  })

  test("the Astro compiler starts the position of an expression one character before its {", async () => {
    const { parse } = await import("@astrojs/compiler")
    const source = "<p>{label}</p>\n"
    const { ast } = await parse(source, { position: true })
    const [paragraph] = ast.children
    const [expression] = paragraph?.type === "element" ? paragraph.children : []
    expect(
      source[expression?.position?.start.offset ?? 0],
      fixed(
        "startOf in scripts/component-reader.mjs, which finds the { of an expression from the offset before it",
      ),
    ).toBe(">")
  })

  test("@types/react doesn't type <selectedcontent>", () => {
    const types = readFileSync(
      join(
        dirname(
          createRequire(import.meta.url).resolve("@types/react/package.json"),
        ),
        "index.d.ts",
      ),
      "utf8",
    )
    expect(
      types,
      fixed("the selectedcontent entry in packages/opui/react/elements.ts"),
    ).not.toMatch(/\bselectedcontent\??:/)
  })

  test("@vue/runtime-dom doesn't type the invoker command and popover attributes", () => {
    const vue = createRequire(
      createRequire(import.meta.url).resolve("vue/package.json"),
    )
    const types = readFileSync(
      join(
        dirname(vue.resolve("@vue/runtime-dom/package.json")),
        "dist/runtime-dom.d.ts",
      ),
      "utf8",
    )
    expect(
      [
        "command",
        "commandfor",
        "popover",
        "popovertarget",
        "popovertargetaction",
      ].filter((name) => new RegExp(`\\b${name}\\??:`).test(types)),
      fixed("these entries in packages/opui/vue/elements.ts"),
    ).toEqual([])
  })

  test("Vue resolves <search> and <selectedcontent> as components and types neither", () => {
    const tags = ["search", "selectedcontent"]
    const { code } = compileTemplate({
      filename: "Box.vue",
      id: "box",
      source: tags.map((tag) => `<${tag}></${tag}>`).join(""),
    })
    const types = readFileSync(
      join(
        dirname(
          createRequire(
            createRequire(import.meta.url).resolve("vue/package.json"),
          ).resolve("@vue/runtime-dom/package.json"),
        ),
        "dist/runtime-dom.d.ts",
      ),
      "utf8",
    )
    expect(
      tags.filter((tag) => !code.includes(`_resolveComponent("${tag}")`)),
      fixed(
        'these tags in isVueElementTag in src/utils/framework.js, and <component is="search"> in the examples',
      ),
    ).toEqual([])
    expect(
      tags.filter((tag) =>
        new RegExp(`\\b${tag}\\??: HTMLAttributes`).test(types),
      ),
      fixed("the selectedcontent entry in packages/opui/vue/elements.ts"),
    ).toEqual([])
    expect(types).toMatch(/\bsection\??: HTMLAttributes/)
  })

  test("React leaves an empty style attribute when the style prop goes from an object to undefined", () => {
    type Stub = Record<string, unknown> & { childNodes: Stub[] }
    const removed: string[] = []
    const set: unknown[][] = []
    const nodeOf = (nodeType: number, nodeName: string) => {
      const node: Stub = {
        addEventListener: () => {},
        appendChild: (child: Stub) => {
          child.parentNode = node
          node.childNodes.push(child)
          return child
        },
        childNodes: [],
        namespaceURI: "http://www.w3.org/1999/xhtml",
        nodeName,
        nodeType,
        removeAttribute: (name: string) => removed.push(name),
        removeChild: (child: Stub) => {
          node.childNodes.splice(node.childNodes.indexOf(child), 1)
          return child
        },
        setAttribute: () => {},
        style: { setProperty: (...args: unknown[]) => set.push(args) },
        tagName: nodeName,
      }
      return node
    }
    const document = nodeOf(9, "#document")
    const elementOf = (tag: string) => {
      const element = nodeOf(1, tag.toUpperCase())
      element.ownerDocument = document
      return element
    }
    Object.assign(document, {
      activeElement: null,
      createElement: elementOf,
      defaultView: { document, HTMLIFrameElement: class {} },
    })
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
    vi.stubGlobal("window", {})
    try {
      const container = elementOf("div")
      const root = createRoot(container as unknown as Element)
      act(() => root.render(createElement("span", { style: { "--x": 1 } })))
      act(() => root.render(createElement("span", { style: undefined })))
      act(() => root.unmount())
      expect(set).toEqual([
        ["--x", 1],
        ["--x", ""],
      ])
      expect(
        removed,
        "fixed upstream: remove the Limitations note on the React pages of Anchor, Carousel, Rating and Tooltip, then this entry and react-empty-style in src/upstream/react.ts",
      ).not.toContain("style")
    } finally {
      vi.unstubAllGlobals()
    }
  })

  test("Vue keeps the attributes a component passed through to a component root once they are all removed", async () => {
    type Node = {
      children: Node[]
      parent?: Node
      props: Record<string, unknown>
      tag: string
      text?: string
    }
    const node = (tag: string, text?: string): Node => ({
      children: [],
      props: {},
      tag,
      text,
    })
    const { createApp } = createRenderer<Node, Node>({
      createComment: (text) => node("#comment", text),
      createElement: (tag) => node(tag),
      createText: (text) => node("#text", text),
      insert: (child, parent, anchor) => {
        child.parent = parent
        const index = anchor ? parent.children.indexOf(anchor) : -1
        if (index < 0) parent.children.push(child)
        else parent.children.splice(index, 0, child)
      },
      nextSibling: (child) =>
        child.parent?.children[child.parent.children.indexOf(child) + 1] ??
        null,
      parentNode: (child) => child.parent ?? null,
      patchProp: (element, key, _previous, next) => {
        if (next == null) delete element.props[key]
        else element.props[key] = next
      },
      remove: (child) => {
        child.parent?.children.splice(child.parent.children.indexOf(child), 1)
      },
      setElementText: (element, text) => {
        element.text = text
      },
      setText: (child, text) => {
        child.text = text
      },
    })
    const Inner = defineComponent({
      template: "<span><slot /></span>",
    })
    const Outer = defineComponent({
      components: { Inner },
      props: ["tone"],
      template: '<Inner :class="tone"><slot /></Inner>',
    })
    const attrs = ref<Record<string, string>>({ title: "Hint" })
    const root = node("root")
    createApp({ render: () => h(Outer, attrs.value) }).mount(root)
    const span = () => root.children.find((child) => child.tag === "span")
    expect(span()?.props.title).toBe("Hint")
    attrs.value = {}
    await nextTick()
    expect(
      span()?.props.title,
      fixed(
        'componentRoot in scripts/component-vue.mjs, which gives a component whose root is another component inheritAttrs: false and v-bind="$attrs" on that root (Badge, Tooltip)',
      ),
    ).toBe("Hint")
  })

  test("Vue's server renderer checks a v-model checkbox whose model holds its false-value", async () => {
    const { code } = compileTemplate({
      compilerOptions: { mode: "function" },
      filename: "Box.vue",
      id: "box",
      source:
        '<input type="checkbox" v-bind="attrs" v-model="model" true-value="yes" false-value="no">',
      ssr: true,
      ssrCssVars: [],
    })
    const modules: Record<string, unknown> = {
      vue: await import("vue"),
      "vue/server-renderer": await import("vue/server-renderer"),
    }
    const ssrRender = new Function("require", code)((id: string) => modules[id])
    const { createSSRApp } = await import("vue")
    const { renderToString } = await import("vue/server-renderer")
    const html = await renderToString(
      createSSRApp({ data: () => ({ attrs: {}, model: "no" }), ssrRender }),
    )
    expect(
      html,
      fixed(
        "the Vue callout in src/docs/components/partials/VueTrueValueCallout.astro and its uses on the Checkbox, Switch and Toggle pages, which warn that a true-value model renders checked on the server (vuejs/core#15973)",
      ),
    ).toContain(" checked")
  })

  test("Vue's compiler gives an optional prop whose type takes undefined no runtime type", () => {
    const { content } = compileScript(
      parse(
        '<script setup lang="ts">\ndefineProps<{ round?: boolean | undefined; size?: "small" | "large" | undefined }>()\n</script>\n',
        { filename: "Child.vue" },
      ).descriptor,
      { id: "child" },
    )
    expect(
      content,
      "fixed upstream: Vue checks the type of an optional prop that takes undefined, so remove this entry and vue-optional-prop-runtime-type in src/upstream/vue.ts",
    ).toMatch(
      /round: \{ type: Boolean, required: false, skipCheck: true \},\s*size: \{ type: null, required: false \}/,
    )
  })

  test("Astro's dev CSS collector compiles the files behind ?raw imports", () => {
    const source = readFileSync(
      createRequire(
        createRequire(import.meta.url).resolve("astro/package.json"),
      ).resolve(
        "@astrojs/vite-plugin-astro/_internal/vite-plugin-css/collect.js",
      ),
      "utf-8",
    )
    const walk = source.slice(
      source.indexOf("async function ensureModulesLoaded"),
      source.indexOf("function* collectCSSWithOrder"),
    )
    expect(walk).toContain("importedModules")
    expect(
      walk,
      fixed("astro.config.mjs, the opui-raw-without-module-edge plugin"),
    ).not.toMatch(/raw/i)
  })

  test("Lightning CSS folds animation-timeline into the animation shorthand when Astro minifies", () => {
    const astro = createRequire(import.meta.url).resolve("astro/package.json")
    const vite = createRequire(astro).resolve("vite")
    const { transform } = createRequire(vite)("lightningcss")
    expect(
      readFileSync(
        new URL("dist/core/build/vite-build-config.js", pathToFileURL(astro)),
        "utf-8",
      ),
    ).toContain('target: "esnext"')
    expect(
      transform({
        code: Buffer.from(
          ".a{animation:fill linear both;animation-timeline:scroll(root)}",
        ),
        filename: "a.css",
        minify: true,
      }).code.toString(),
      fixed(
        "the components that write animation-* longhands, and the timeline shorthand problem in scripts/check-dist.mjs",
      ),
    ).toBe(".a{animation:linear both fill scroll(root)}")
  })

  test("Lightning CSS rejects an anchored() container query", () => {
    const astro = createRequire(import.meta.url).resolve("astro/package.json")
    const vite = createRequire(astro).resolve("vite")
    const { transform } = createRequire(vite)("lightningcss")
    expect(
      () =>
        transform({
          code: Buffer.from(
            "@container anchored(fallback: flip-inline){.a{color:red}}",
          ),
          filename: "a.css",
        }),
      fixed(
        "packages/opui/css/components/menu.css, the inset formula for submenus of submenus",
      ),
    ).toThrow('Function("anchored")')
  })

  test("Nunjucks runs a {% call %} body with the set variables and caller of the macro it calls when both sit in one template", () => {
    const env = new nunjucks.Environment(null, { autoescape: true })
    const card =
      '{% macro card() %}{% set label = "card" %}<p>{{ caller() }}</p>{% endmacro %}'
    expect(
      env.renderString(
        `${card}{% macro page() %}{% set label = "page" %}{% call card() %}{{ label }}{% endcall %}{% endmacro %}{{ page() }}`,
        {},
      ),
      fixed(
        "nunjucksOutputs in scripts/component-nunjucks.mjs, which writes each macro to a template of its own, the one-macro check in tests/unit/nunjucks.test.ts and the replacement rule on the Nunjucks getting-started page",
      ),
    ).toBe("<p>card</p>")
  })

  test("Svelte writes an empty value to a <progress> whose value becomes undefined, with or without a spread, which reads as 0", async () => {
    const internals = "svelte/internal/client" as string
    const svelte = (await import(internals)) as {
      attribute_effect: (
        element: HTMLProgressElement,
        attributes: () => Record<string, unknown>,
      ) => void
      effect_root: (run: () => void) => () => void
      flush: () => void
      get: (source: unknown) => unknown
      set: (source: unknown, value: unknown) => void
      set_value: (element: HTMLProgressElement, value?: number) => void
      state: (value: unknown) => unknown
    }
    vi.stubGlobal("Element", class {})
    try {
      const progress = () =>
        Object.assign(Object.create(Element.prototype), {
          getAttribute: () => null,
          namespaceURI: "http://www.w3.org/1999/xhtml",
          nodeName: "PROGRESS",
          removeAttribute: () => {},
          value: 0,
        }) as HTMLProgressElement
      const plain = progress()
      svelte.set_value(plain, 0.5)
      svelte.set_value(plain, undefined)
      const spread = progress()
      const value = svelte.state(0.5)
      const destroy = svelte.effect_root(() => {
        svelte.attribute_effect(spread, () => ({ value: svelte.get(value) }))
      })
      svelte.flush()
      expect(spread.value).toBe(0.5)
      svelte.set(value, undefined)
      svelte.flush()
      destroy()
      expect(
        [plain.value, spread.value],
        fixed(
          "the {#key value == null} that scripts/print-template.ts puts around the <progress> in packages/opui/components/Progress/Progress.svelte, after tests/e2e/updates.spec.ts passes without it",
        ),
      ).toEqual(["", ""])
    } finally {
      vi.unstubAllGlobals()
    }
  })

  test("parse5 drops the button and div inside a select", () => {
    const [select] = parseFragment(
      "<select><button><selectedcontent></selectedcontent></button><div><option>a</option></div></select>",
    ).childNodes
    expect(
      "childNodes" in select
        ? select.childNodes.map((node) => node.nodeName)
        : [],
      fixed(
        "scripts/html-tokens.mjs, where browserView and parse5View skip the children of a select",
      ),
    ).toEqual(["option"])
  })
})
