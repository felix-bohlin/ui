import { createElement } from "react"
import { ssr } from "@solidjs/web"
import { createComponent } from "solid-js"
import { h } from "vue"
import { afterAll, beforeEach, describe, expect, test, vi } from "vitest"
import type { ComponentFramework } from "../../src/component-api/frameworks"
import AnchorReact from "../../packages/opui/components/Anchor/Anchor.react"
import AnchorSolid from "../../packages/opui/components/Anchor/Anchor.solid"
import AnchorVue from "../../packages/opui/components/Anchor/Anchor.vue"
import AnchorContentReact from "../../packages/opui/components/Anchor/AnchorContent.react"
import AnchorContentSolid from "../../packages/opui/components/Anchor/AnchorContent.solid"
import AnchorContentVue from "../../packages/opui/components/Anchor/AnchorContent.vue"
import AvatarAstro from "../../packages/opui/components/Avatar/Avatar.astro"
import AvatarReact from "../../packages/opui/components/Avatar/Avatar.react"
import AvatarSolid from "../../packages/opui/components/Avatar/Avatar.solid"
import AvatarSvelte from "../../packages/opui/components/Avatar/Avatar.svelte"
import AvatarVue from "../../packages/opui/components/Avatar/Avatar.vue"
import CalloutAstro from "../../packages/opui/components/Callout/Callout.astro"
import CalloutReact from "../../packages/opui/components/Callout/Callout.react"
import CalloutSolid from "../../packages/opui/components/Callout/Callout.solid"
import CalloutSvelte from "../../packages/opui/components/Callout/Callout.svelte"
import CalloutVue from "../../packages/opui/components/Callout/Callout.vue"
import CheckboxAstro from "../../packages/opui/components/Checkbox/Checkbox.astro"
import CheckboxReact from "../../packages/opui/components/Checkbox/Checkbox.react"
import CheckboxSolid from "../../packages/opui/components/Checkbox/Checkbox.solid"
import CheckboxSvelte from "../../packages/opui/components/Checkbox/Checkbox.svelte"
import CheckboxVue from "../../packages/opui/components/Checkbox/Checkbox.vue"
import DialogReact from "../../packages/opui/components/Dialog/Dialog.react"
import DialogSolid from "../../packages/opui/components/Dialog/Dialog.solid"
import DialogVue from "../../packages/opui/components/Dialog/Dialog.vue"
import DialogHeaderAstro from "../../packages/opui/components/Dialog/DialogHeader.astro"
import DialogHeaderReact from "../../packages/opui/components/Dialog/DialogHeader.react"
import DialogHeaderSolid from "../../packages/opui/components/Dialog/DialogHeader.solid"
import DialogHeaderSvelte from "../../packages/opui/components/Dialog/DialogHeader.svelte"
import DialogHeaderVue from "../../packages/opui/components/Dialog/DialogHeader.vue"
import DialogTitleReact from "../../packages/opui/components/Dialog/DialogTitle.react"
import DialogTitleSolid from "../../packages/opui/components/Dialog/DialogTitle.solid"
import DialogTitleVue from "../../packages/opui/components/Dialog/DialogTitle.vue"
import DrawerReact from "../../packages/opui/components/Drawer/Drawer.react"
import DrawerSolid from "../../packages/opui/components/Drawer/Drawer.solid"
import DrawerVue from "../../packages/opui/components/Drawer/Drawer.vue"
import DrawerHeaderAstro from "../../packages/opui/components/Drawer/DrawerHeader.astro"
import DrawerHeaderReact from "../../packages/opui/components/Drawer/DrawerHeader.react"
import DrawerHeaderSolid from "../../packages/opui/components/Drawer/DrawerHeader.solid"
import DrawerHeaderSvelte from "../../packages/opui/components/Drawer/DrawerHeader.svelte"
import DrawerHeaderVue from "../../packages/opui/components/Drawer/DrawerHeader.vue"
import DrawerTitleReact from "../../packages/opui/components/Drawer/DrawerTitle.react"
import DrawerTitleSolid from "../../packages/opui/components/Drawer/DrawerTitle.solid"
import DrawerTitleVue from "../../packages/opui/components/Drawer/DrawerTitle.vue"
import FieldAstro from "../../packages/opui/components/Field/Field.astro"
import FieldReact from "../../packages/opui/components/Field/Field.react"
import FieldSolid from "../../packages/opui/components/Field/Field.solid"
import FieldVue from "../../packages/opui/components/Field/Field.vue"
import FieldSvelte from "../../packages/opui/components/Field/Field.svelte"
import FieldLegendReact from "../../packages/opui/components/FieldLegend/FieldLegend.react"
import FieldLegendSolid from "../../packages/opui/components/FieldLegend/FieldLegend.solid"
import FieldLegendVue from "../../packages/opui/components/FieldLegend/FieldLegend.vue"
import FieldsetReact from "../../packages/opui/components/Fieldset/Fieldset.react"
import FieldsetSolid from "../../packages/opui/components/Fieldset/Fieldset.solid"
import FieldsetVue from "../../packages/opui/components/Fieldset/Fieldset.vue"
import OneTimeCodeAstro from "../../packages/opui/components/OneTimeCode/OneTimeCode.astro"
import OneTimeCodeReact from "../../packages/opui/components/OneTimeCode/OneTimeCode.react"
import OneTimeCodeSolid from "../../packages/opui/components/OneTimeCode/OneTimeCode.solid"
import OneTimeCodeSvelte from "../../packages/opui/components/OneTimeCode/OneTimeCode.svelte"
import OneTimeCodeVue from "../../packages/opui/components/OneTimeCode/OneTimeCode.vue"
import RadioAstro from "../../packages/opui/components/Radio/Radio.astro"
import RadioReact from "../../packages/opui/components/Radio/Radio.react"
import RadioSolid from "../../packages/opui/components/Radio/Radio.solid"
import RadioSvelte from "../../packages/opui/components/Radio/Radio.svelte"
import RadioVue from "../../packages/opui/components/Radio/Radio.vue"
import SwitchAstro from "../../packages/opui/components/Switch/Switch.astro"
import SwitchReact from "../../packages/opui/components/Switch/Switch.react"
import SwitchSolid from "../../packages/opui/components/Switch/Switch.solid"
import SwitchSvelte from "../../packages/opui/components/Switch/Switch.svelte"
import SwitchVue from "../../packages/opui/components/Switch/Switch.vue"
import TabsAstro from "../../packages/opui/components/Tabs/Tabs.astro"
import TabsReact from "../../packages/opui/components/Tabs/Tabs.react"
import TabsSolid from "../../packages/opui/components/Tabs/Tabs.solid"
import TabsSvelte from "../../packages/opui/components/Tabs/Tabs.svelte"
import TabsVue from "../../packages/opui/components/Tabs/Tabs.vue"
import ToggleGroupAstro from "../../packages/opui/components/ToggleGroup/ToggleGroup.astro"
import ToggleGroupReact from "../../packages/opui/components/ToggleGroup/ToggleGroup.react"
import ToggleGroupSolid from "../../packages/opui/components/ToggleGroup/ToggleGroup.solid"
import ToggleGroupSvelte from "../../packages/opui/components/ToggleGroup/ToggleGroup.svelte"
import ToggleGroupVue from "../../packages/opui/components/ToggleGroup/ToggleGroup.vue"
import { resetWarnings, WARNED_ONCE } from "../../packages/opui/components/dev"
import AnchorContentAttributesAstro from "./fixtures/AnchorContentAttributes.astro"
import AnchorContentAttributesSvelte from "./fixtures/AnchorContentAttributes.svelte"
import ReplacedIdsAstro from "./fixtures/ReplacedIds.astro"
import ReplacedIdsSvelte from "./fixtures/ReplacedIds.svelte"
import { render, renderNunjucks } from "./renderers"

const CONTROLS: Record<string, Record<ComponentFramework, unknown>> = {
  Checkbox: {
    astro: CheckboxAstro,
    nunjucks: "Checkbox",
    react: CheckboxReact,
    solid: CheckboxSolid,
    svelte: CheckboxSvelte,
    vue: CheckboxVue,
  },
  Radio: {
    astro: RadioAstro,
    nunjucks: "Radio",
    react: RadioReact,
    solid: RadioSolid,
    svelte: RadioSvelte,
    vue: RadioVue,
  },
  Switch: {
    astro: SwitchAstro,
    nunjucks: "Switch",
    react: SwitchReact,
    solid: SwitchSolid,
    svelte: SwitchSvelte,
    vue: SwitchVue,
  },
}

const FRAMEWORKS = Object.keys(render) as ComponentFramework[]

const CONTROL_FRAMEWORKS = Object.keys(render) as ComponentFramework[]

const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
const warnings = () =>
  warn.mock.calls.map(([message]) => {
    const text = String(message)
    expect(text.endsWith(` ${WARNED_ONCE}`)).toBe(true)
    return text.slice(0, -WARNED_ONCE.length - 1)
  })

beforeEach(() => {
  warn.mockClear()
  resetWarnings()
})

afterAll(() => {
  warn.mockRestore()
})

describe.each(Object.entries(CONTROLS))("%s", (name, components) => {
  test.each(CONTROL_FRAMEWORKS)(
    "%s warns when it has no accessible name",
    async (framework) => {
      await render[framework](components[framework], { value: "a" })
      expect(warnings()).toEqual([
        `[OPUI ${name}] Missing accessible name. Provide a default slot, and set \`hideLabel\` to hide it visually.`,
      ])
    },
  )

  test.each(CONTROL_FRAMEWORKS)(
    "%s warns once when it renders again",
    async (framework) => {
      await render[framework](components[framework], { value: "a" })
      await render[framework](components[framework], { value: "b" })
      expect(warnings()).toEqual([
        `[OPUI ${name}] Missing accessible name. Provide a default slot, and set \`hideLabel\` to hide it visually.`,
      ])
    },
  )

  test.each(CONTROL_FRAMEWORKS)(
    "%s doesn't warn when a label or aria-label names it",
    async (framework) => {
      await render[framework](components[framework], {
        label: "Named",
        value: "a",
      })
      await render[framework](components[framework], {
        "aria-label": "Named",
        value: "a",
      })
      expect(warnings()).toEqual([])
    },
  )
})

const TOGGLE_GROUP: Record<ComponentFramework, unknown> = {
  astro: ToggleGroupAstro,
  nunjucks: "ToggleGroup",
  react: ToggleGroupReact,
  solid: ToggleGroupSolid,
  svelte: ToggleGroupSvelte,
  vue: ToggleGroupVue,
}

describe("ToggleGroup", () => {
  test.each(FRAMEWORKS)(
    "%s warns when it has no accessible name",
    async (framework) => {
      await render[framework](TOGGLE_GROUP[framework], {})
      expect(warnings()).toEqual([
        "[OPUI ToggleGroup] Missing accessible name. Name the group with `aria-label`, or with `aria-labelledby` pointing at a visible heading.",
      ])
    },
  )

  test.each(FRAMEWORKS)(
    "%s doesn't warn when aria-label or aria-labelledby names it",
    async (framework) => {
      await render[framework](TOGGLE_GROUP[framework], {
        "aria-label": "Text alignment",
      })
      await render[framework](TOGGLE_GROUP[framework], {
        "aria-labelledby": "heading",
      })
      expect(warnings()).toEqual([])
    },
  )
})

const AVATAR: Record<ComponentFramework, unknown> = {
  astro: AvatarAstro,
  nunjucks: "Avatar",
  react: AvatarReact,
  solid: AvatarSolid,
  svelte: AvatarSvelte,
  vue: AvatarVue,
}

describe("Avatar", () => {
  test.each(FRAMEWORKS)(
    "%s warns when a link or button avatar has no accessible name",
    async (framework) => {
      const message =
        "[OPUI Avatar] Missing accessible name. A link or button Avatar needs `label`, `aria-label` or `aria-labelledby`."
      await render[framework](AVATAR[framework], { as: "button" })
      expect(warnings()).toEqual([message])
      warn.mockClear()
      resetWarnings()
      await render[framework](AVATAR[framework], { href: "/people/lena" })
      expect(warnings()).toEqual([message])
    },
  )

  test.each(FRAMEWORKS)(
    "%s doesn't warn for a named link or button avatar, or for a decorative one",
    async (framework) => {
      await render[framework](AVATAR[framework], {
        as: "button",
        label: "Lena Handén",
      })
      await render[framework](AVATAR[framework], {
        "aria-label": "Lena Handén",
        href: "/people/lena",
      })
      await render[framework](AVATAR[framework], {})
      expect(warnings()).toEqual([])
    },
  )

  test.each(FRAMEWORKS)(
    "%s names an image with label, and hides the content of an avatar without an image",
    async (framework) => {
      expect(
        await render[framework](AVATAR[framework], {
          label: "Lena Handén",
          src: "/lena.jpg",
        }),
      ).toContain('alt="Lena Handén"')
      expect(
        await render[framework](AVATAR[framework], { src: "/lena.jpg" }),
      ).toMatch(/ alt(="")?[ />]/)
      const letters = await render[framework](AVATAR[framework], {
        label: "Lena Handén",
      })
      expect(letters).toContain('<span aria-hidden="true">')
      expect(letters).toContain('<span class="ui-sr-only">Lena Handén</span>')
      expect(await render[framework](AVATAR[framework], {})).not.toContain(
        "ui-sr-only",
      )
    },
  )
})

const TABS: Record<ComponentFramework, unknown> = {
  astro: TabsAstro,
  nunjucks: "Tabs",
  react: TabsReact,
  solid: TabsSolid,
  svelte: TabsSvelte,
  vue: TabsVue,
}

describe("Tabs", () => {
  test.each(FRAMEWORKS)(
    "%s warns when its radio group has no accessible name",
    async (framework) => {
      await render[framework](TABS[framework], { role: "radiogroup" })
      expect(warnings()).toEqual([
        "[OPUI Tabs] Missing accessible name. Name the group with `aria-label`, or with `aria-labelledby` pointing at a visible heading.",
      ])
    },
  )

  test.each(FRAMEWORKS)(
    "%s doesn't warn without the role or when aria-label names it",
    async (framework) => {
      await render[framework](TABS[framework], {})
      await render[framework](TABS[framework], {
        "aria-label": "Show in the feed",
        role: "radiogroup",
      })
      expect(warnings()).toEqual([])
    },
  )
})

const FIELDS: Record<string, Record<ComponentFramework, unknown>> = {
  Field: {
    astro: FieldAstro,
    nunjucks: "Field",
    react: FieldReact,
    solid: FieldSolid,
    svelte: FieldSvelte,
    vue: FieldVue,
  },
  OneTimeCode: {
    astro: OneTimeCodeAstro,
    nunjucks: "OneTimeCode",
    react: OneTimeCodeReact,
    solid: OneTimeCodeSolid,
    svelte: OneTimeCodeSvelte,
    vue: OneTimeCodeVue,
  },
}

describe.each(Object.entries(FIELDS))("%s", (name, components) => {
  const forProp = (framework: ComponentFramework) =>
    framework === "react" ? { htmlFor: "code" } : { for: "code" }

  test.each(FRAMEWORKS)(
    "%s warns when aria-describedby or aria-invalid is passed to it, not the control",
    async (framework) => {
      await render[framework](components[framework], {
        ...forProp(framework),
        "aria-describedby": "code-end-text",
        "aria-invalid": "true",
        endText: "Wrong code.",
      })
      expect(warnings()).toEqual([
        `[OPUI ${name}] \`aria-describedby\` goes on your control, not on the ${name}, which passes it to its root \`<div>\`.`,
        `[OPUI ${name}] \`aria-invalid\` goes on your control, not on the ${name}, which passes it to its root \`<div>\`.`,
      ])
    },
  )

  test.each(FRAMEWORKS)("%s doesn't warn without them", async (framework) => {
    await render[framework](components[framework], {
      ...forProp(framework),
      endText: "Wrong code.",
    })
    expect(warnings()).toEqual([])
  })
})

const replacedIds: Record<
  ComponentFramework,
  (labelledby?: string) => Promise<string>
> = {
  astro: (labelledby) => render.astro(ReplacedIdsAstro, { labelledby }),
  nunjucks: async (labelledby) =>
    renderNunjucks(
      `{% from "opui/index.njk" import Dialog, DialogTitle, Drawer, DrawerTitle, FieldLegend, Fieldset %}
{% call Dialog({ "aria-labelledby": labelledby }) %}
  {% call DialogTitle({ id: "own-dialog-title" }) %}Title{% endcall %}
{% endcall %}
{% call Drawer({ "aria-labelledby": labelledby, id: "drawer" }) %}
  {% call DrawerTitle({ id: "own-title" }) %}Title{% endcall %}
{% endcall %}
{% call Fieldset({ "aria-labelledby": labelledby, as: "div" }) %}
  {% call FieldLegend({ id: "own-legend" }) %}Shipping{% endcall %}
{% endcall %}`,
      { labelledby },
    ),
  react: (labelledby) =>
    render.react(() =>
      createElement(
        "div",
        null,
        createElement(
          DialogReact,
          { "aria-labelledby": labelledby },
          createElement(DialogTitleReact, { id: "own-dialog-title" }, "Title"),
        ),
        createElement(
          DrawerReact,
          { "aria-labelledby": labelledby, id: "drawer" },
          createElement(DrawerTitleReact, { id: "own-title" }, "Title"),
        ),
        createElement(
          FieldsetReact,
          { "aria-labelledby": labelledby, as: "div" },
          createElement(FieldLegendReact, { id: "own-legend" }, "Shipping"),
        ),
      ),
    ),
  solid: (labelledby) =>
    render.solid(() => [
      createComponent(DialogSolid, {
        "aria-labelledby": labelledby,
        get children() {
          return createComponent(DialogTitleSolid, {
            children: "Title",
            id: "own-dialog-title",
          })
        },
      }),
      createComponent(DrawerSolid, {
        "aria-labelledby": labelledby,
        get children() {
          return createComponent(DrawerTitleSolid, {
            children: "Title",
            id: "own-title",
          })
        },
        id: "drawer",
      }),
      createComponent(FieldsetSolid, {
        "aria-labelledby": labelledby,
        as: "div",
        get children() {
          return createComponent(FieldLegendSolid, {
            children: "Shipping",
            id: "own-legend",
          })
        },
      }),
    ]),
  svelte: (labelledby) => render.svelte(ReplacedIdsSvelte, { labelledby }),
  vue: (labelledby) =>
    render.vue({
      render: () => [
        h(DialogVue, { "aria-labelledby": labelledby }, () =>
          h(DialogTitleVue, { id: "own-dialog-title" }, () => "Title"),
        ),
        h(DrawerVue, { "aria-labelledby": labelledby, id: "drawer" }, () =>
          h(DrawerTitleVue, { id: "own-title" }, () => "Title"),
        ),
        h(FieldsetVue, { "aria-labelledby": labelledby, as: "div" }, () =>
          h(FieldLegendVue, { id: "own-legend" }, () => "Shipping"),
        ),
      ],
    }),
}

describe("DialogTitle, DrawerTitle and FieldLegend ids", () => {
  test.each(FRAMEWORKS)(
    "%s replaces an own id with the generated one and warns",
    async (framework) => {
      const html = await replacedIds[framework]()
      expect(html).not.toContain('id="own-dialog-title"')
      expect(html).not.toContain('id="own-title"')
      expect(html).not.toContain('id="own-legend"')
      const references = [...html.matchAll(/aria-labelledby="([^"]+)"/g)].map(
        ([, id]) => id,
      )
      expect(references).toHaveLength(3)
      for (const id of references) expect(html).toContain(`id="${id}"`)
      expect(warnings()).toEqual([
        "[OPUI DialogTitle] `id` is replaced by the dialog's generated id; pass `aria-labelledby` on the Dialog to keep it.",
        "[OPUI DrawerTitle] `id` is replaced by the drawer's generated id; pass `aria-labelledby` on the Drawer to keep it.",
        "[OPUI FieldLegend] `id` is replaced by the fieldset's generated id; pass `aria-labelledby` on the Fieldset to keep it.",
      ])
    },
  )

  test.each(FRAMEWORKS)(
    "%s keeps the id without a warning when the root has aria-labelledby",
    async (framework) => {
      const html = await replacedIds[framework]("own-dialog-title")
      expect(html).toContain('id="own-dialog-title"')
      expect(html).toContain('id="own-title"')
      expect(html).toContain('id="own-legend"')
      expect(warnings()).toEqual([])
    },
  )
})

const anchorContentAttributes: Record<
  ComponentFramework,
  (hover: boolean) => Promise<string>
> = {
  astro: (hover) => render.astro(AnchorContentAttributesAstro, { hover }),
  nunjucks: async (hover) =>
    renderNunjucks(
      `{% from "opui/index.njk" import Anchor, AnchorContent %}
{% if hover %}
  {% call Anchor({ id: "card", trigger: "hover" }) %}
    <a href="/repo" interestfor="card"> Repo </a>
    {% call AnchorContent({ id: "own", popover: "manual" }) %} Card {% endcall %}
  {% endcall %}
{% else %}
  {% call Anchor() %}
    <button popovertarget="own">Repo</button>
    {% call AnchorContent({ id: "own", popover: "manual" }) %} Card {% endcall %}
  {% endcall %}
{% endif %}`,
      { hover },
    ),
  react: (hover) =>
    render.react(() =>
      hover
        ? createElement(
            AnchorReact,
            { id: "card", trigger: "hover" },
            createElement("a", { href: "/repo", interestfor: "card" }, "Repo"),
            createElement(
              AnchorContentReact,
              { id: "own", popover: "manual" },
              "Card",
            ),
          )
        : createElement(
            AnchorReact,
            null,
            createElement("button", { popoverTarget: "own" }, "Repo"),
            createElement(
              AnchorContentReact,
              { id: "own", popover: "manual" },
              "Card",
            ),
          ),
    ),
  solid: (hover) =>
    render.solid(() =>
      hover
        ? createComponent(AnchorSolid, {
            get children() {
              return [
                ssr('<a href="/repo" interestfor="card">Repo</a>'),
                createComponent(AnchorContentSolid, {
                  children: "Card",
                  id: "own",
                  popover: "manual",
                }),
              ]
            },
            id: "card",
            trigger: "hover",
          })
        : createComponent(AnchorSolid, {
            get children() {
              return [
                ssr('<button popovertarget="own">Repo</button>'),
                createComponent(AnchorContentSolid, {
                  children: "Card",
                  id: "own",
                  popover: "manual",
                }),
              ]
            },
          }),
    ),
  svelte: (hover) => render.svelte(AnchorContentAttributesSvelte, { hover }),
  vue: (hover) =>
    render.vue({
      render: () =>
        hover
          ? h(AnchorVue, { id: "card", trigger: "hover" }, () => [
              h("a", { href: "/repo", interestfor: "card" }, "Repo"),
              h(
                AnchorContentVue,
                { id: "own", popover: "manual" },
                () => "Card",
              ),
            ])
          : h(AnchorVue, null, () => [
              h("button", { popovertarget: "own" }, "Repo"),
              h(
                AnchorContentVue,
                { id: "own", popover: "manual" },
                () => "Card",
              ),
            ]),
    }),
}

const floatingAttributes = (html: string) =>
  [...html.matchAll(/<span\s+class="ui-floating"([^>]*)>/g)].map(
    ([, attributes]) => attributes.trim().replace(/\s+/g, " "),
  )

describe("AnchorContent id and popover", () => {
  test.each(FRAMEWORKS)(
    "%s keeps the hover anchor's and warns",
    async (framework) => {
      expect(
        floatingAttributes(await anchorContentAttributes[framework](true)),
      ).toEqual(['id="card" popover="hint"'])
      expect(warnings()).toEqual([
        '[OPUI AnchorContent] `id` and `popover` are replaced by the anchor\'s, since `trigger="hover"` shows the content through `interestfor` on the trigger. Pass `id` on the Anchor.',
      ])
    },
  )

  test.each(FRAMEWORKS)(
    "%s keeps its own without a warning when the anchor always shows it",
    async (framework) => {
      expect(
        floatingAttributes(await anchorContentAttributes[framework](false)),
      ).toEqual(['id="own" popover="manual"'])
      expect(warnings()).toEqual([])
    },
  )
})

const ICON = '<svg aria-hidden="true"></svg>'

const CALLOUT: Record<ComponentFramework, unknown> = {
  astro: CalloutAstro,
  nunjucks: "Callout",
  react: CalloutReact,
  solid: CalloutSolid,
  svelte: CalloutSvelte,
  vue: CalloutVue,
}

describe("Callout", () => {
  test.each(FRAMEWORKS)(
    "%s doesn't warn with a close button and its icon",
    async (framework) => {
      await render[framework](
        CALLOUT[framework],
        { closeButton: true },
        { "close-icon": ICON },
      )
      expect(warnings()).toEqual([])
    },
  )

  test.each(FRAMEWORKS)(
    "%s warns when a close icon is passed without closeButton",
    async (framework) => {
      await render[framework](CALLOUT[framework], {}, { "close-icon": ICON })
      expect(warnings()).toEqual([
        "[OPUI Callout] The close icon is ignored without `closeButton`, since it only shows in the close button. Set `closeButton` to add the button.",
      ])
    },
  )

  test.each(FRAMEWORKS)(
    "%s doesn't warn about a close icon when closeButton is false",
    async (framework) => {
      await render[framework](
        CALLOUT[framework],
        { closeButton: false },
        { "close-icon": ICON },
      )
      expect(warnings()).toEqual([])
    },
  )
})

const DIALOG_HEADER: Record<ComponentFramework, unknown> = {
  astro: DialogHeaderAstro,
  nunjucks: "DialogHeader",
  react: DialogHeaderReact,
  solid: DialogHeaderSolid,
  svelte: DialogHeaderSvelte,
  vue: DialogHeaderVue,
}

describe("DialogHeader", () => {
  test.each(FRAMEWORKS)(
    "%s warns when its close button has no dialog id to close",
    async (framework) => {
      await render[framework](DIALOG_HEADER[framework], {
        closeButton: true,
      })
      expect(warnings()).toEqual([
        "[OPUI DialogHeader] `closeButton` adds a close button that closes a dialog through its `id`. Pass `id` on the Dialog, or outside a Dialog set `commandfor` to the id of the dialog to close.",
      ])
    },
  )

  test.each(FRAMEWORKS)(
    "%s doesn't warn when commandfor names the dialog, and points the close button at it",
    async (framework) => {
      const html = await render[framework](DIALOG_HEADER[framework], {
        closeButton: true,
        commandfor: "shortcuts",
      })
      expect(warnings()).toEqual([])
      expect(html).toContain('commandfor="shortcuts"')
    },
  )

  test.each(FRAMEWORKS)(
    "%s doesn't warn without a close button",
    async (framework) => {
      await render[framework](DIALOG_HEADER[framework], {})
      expect(warnings()).toEqual([])
    },
  )

  test.each(FRAMEWORKS)(
    "%s warns when a close icon is passed without closeButton",
    async (framework) => {
      await render[framework](
        DIALOG_HEADER[framework],
        {},
        { "close-icon": ICON },
      )
      expect(warnings()).toEqual([
        "[OPUI DialogHeader] The close icon is ignored without `closeButton`, since it only shows in the close button. Set `closeButton` to add the button.",
      ])
    },
  )

  test.each(FRAMEWORKS)(
    "%s doesn't warn about a close icon when closeButton is false",
    async (framework) => {
      await render[framework](
        DIALOG_HEADER[framework],
        { closeButton: false },
        { "close-icon": ICON },
      )
      expect(warnings()).toEqual([])
    },
  )
})

const DRAWER_HEADER: Record<ComponentFramework, unknown> = {
  astro: DrawerHeaderAstro,
  nunjucks: "DrawerHeader",
  react: DrawerHeaderReact,
  solid: DrawerHeaderSolid,
  svelte: DrawerHeaderSvelte,
  vue: DrawerHeaderVue,
}

describe("DrawerHeader", () => {
  test.each(FRAMEWORKS)(
    "%s warns when its close button has no dialog to close",
    async (framework) => {
      await render[framework](DRAWER_HEADER[framework], { closeButton: true })
      expect(warnings()).toEqual([
        "[OPUI DrawerHeader] `closeButton` adds a close button that closes a dialog through its `id`. Pass `id` on the Drawer, or outside a Drawer set `commandfor` to the id of the dialog to close.",
      ])
    },
  )

  test.each(FRAMEWORKS)(
    "%s doesn't warn when commandfor names the dialog, and points the close button at it",
    async (framework) => {
      const html = await render[framework](DRAWER_HEADER[framework], {
        closeButton: true,
        commandfor: "folders",
      })
      expect(warnings()).toEqual([])
      expect(html).toContain('commandfor="folders"')
    },
  )

  test.each(FRAMEWORKS)(
    "%s doesn't warn without a close button",
    async (framework) => {
      await render[framework](DRAWER_HEADER[framework], {})
      expect(warnings()).toEqual([])
    },
  )

  test.each(FRAMEWORKS)(
    "%s warns when a close icon is passed without closeButton",
    async (framework) => {
      await render[framework](
        DRAWER_HEADER[framework],
        {},
        { "close-icon": ICON },
      )
      expect(warnings()).toEqual([
        "[OPUI DrawerHeader] The close icon is ignored without `closeButton`, since it only shows in the close button. Set `closeButton` to add the button.",
      ])
    },
  )

  test.each(FRAMEWORKS)(
    "%s doesn't warn about a close icon when closeButton is false",
    async (framework) => {
      await render[framework](
        DRAWER_HEADER[framework],
        { closeButton: false },
        { "close-icon": ICON },
      )
      expect(warnings()).toEqual([])
    },
  )
})
