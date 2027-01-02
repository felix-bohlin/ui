import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import type { CDPSession, Locator, Page } from "@playwright/test"
import type { ToasterElement } from "../../packages/opui/elements/toaster.js"
import { PACKAGE_FRAMEWORK_IDS } from "../../src/utils/framework"
import { failsIn } from "../expectations"
import {
  axeNodes,
  computed,
  contrast,
  FRAMEWORKS,
  hasExample,
  HYDRATED,
  needs,
  openFixture,
  resolveColor,
  settle,
  supports,
} from "./fixtures"
import type { Framework } from "./fixtures"

type Interaction = (context: {
  framework: Framework
  page: Page
  root: Locator
}) => Promise<void>

const SCRIPTED = PACKAGE_FRAMEWORK_IDS.filter((id) => id !== "nunjucks")

const interaction = (
  component: string,
  name: string,
  title: string,
  run: Interaction,
  frameworks: readonly Framework[] = FRAMEWORKS,
) => {
  const available = frameworks.filter((framework) =>
    hasExample(framework, component, name),
  )
  if (available.length === 0) {
    throw new Error(`no ${component}/${name} example in any framework`)
  }
  for (const framework of available) {
    const modes = HYDRATED.includes(framework) ? ["", "?hydrate"] : [""]
    for (const search of modes) {
      test(`${framework}${search ? " hydrated" : ""} ${title}`, async ({
        page,
      }) => {
        await openFixture(page, framework, component, search)
        const root = page.locator(`[data-example="${name}"]`)
        await expect(root, `${framework} ${component}/${name}`).toHaveCount(1)
        await run({ framework, page, root })
      })
    }
  }
}

const expectFocusWithin = (locator: Locator) =>
  expect
    .poll(() => locator.evaluate((el) => el.contains(document.activeElement)))
    .toBe(true)

interaction(
  "anchor",
  "ProfileCard",
  "hover card shows on hover, through the compat layer without interest invokers",
  async ({ page, root }) => {
    const trigger = root.getByRole("link", { name: "Kinga Headstock" })
    const card = root.getByText("Five-string bass")

    await expect(card).toBeHidden()
    await trigger.hover()
    await expect(card).toBeVisible()
    await page.mouse.move(0, 0)
    await expect(card).toBeHidden()
  },
)

interaction(
  "anchor",
  "Inline",
  "inline hover content stays in its paragraph and shows on hover",
  async ({ page, root }) => {
    const trigger = root.getByRole("link", { name: "action" })
    const definition = root.getByText("but can buzz")

    await expect(root.locator("p .ui-floating")).toHaveCount(1)
    await expect(definition).toBeHidden()
    await trigger.hover()
    await expect(definition).toBeVisible()
    await page.mouse.move(0, 0)
    await expect(definition).toBeHidden()
  },
)

interaction(
  "accordion",
  "Basics",
  "accordion toggles with click and keyboard",
  async ({ root }) => {
    const details = root.locator("details").first()
    const summary = details.locator("summary")

    await summary.click()
    await expect(details).toHaveAttribute("open")
    await summary.press("Enter")
    await expect(details).not.toHaveAttribute("open")
    await summary.press("Space")
    await expect(details).toHaveAttribute("open")
  },
)

interaction(
  "accordion",
  "GroupSingle",
  "accordion group keeps one item open",
  async ({ root }) => {
    const items = root.locator("details")

    await items.nth(0).locator("summary").click()
    await items.nth(1).locator("summary").click()
    await expect(items.nth(1)).toHaveAttribute("open")
    await expect(items.nth(0)).not.toHaveAttribute("open")
  },
)

interaction(
  "breadcrumb",
  "Basics",
  "breadcrumb separators stay out of the accessibility tree",
  async ({ page, root }) => {
    const nav = root.getByRole("navigation", { name: "Breadcrumb" })
    await expect(nav.getByRole("listitem")).toHaveCount(3)
    await expect(nav.getByRole("link")).toHaveCount(2)
    await expect(nav.locator('[aria-current="page"]')).toHaveText(
      "Friday jam night",
    )
    const browser = page.context().browser()?.browserType().name()
    if (browser !== "chromium") return
    const separator = await nav
      .locator("li + li")
      .first()
      .evaluate((li) => getComputedStyle(li, "::before").content)
    expect(separator).toBe('"/" / ""')
    const cdp = await page.context().newCDPSession(page)
    const { result } = await cdp.send("Runtime.evaluate", {
      expression: `document.querySelector('[data-example="Basics"] .ui-breadcrumb')`,
    })
    const { nodes } = await cdp.send("Accessibility.queryAXTree", {
      objectId: result.objectId,
      role: "StaticText",
    })
    const texts = nodes.map((node) => String(node.name?.value ?? ""))
    expect(texts).toContain("Groups")
    expect(texts.filter((text) => text.includes("/"))).toEqual([])
  },
  ["html"],
)

interaction(
  "breadcrumb",
  "Overflow",
  "breadcrumb overflow scrolls one row or truncates the middle levels",
  async ({ root }) => {
    const scroll = root.locator(".ui-overflow-scroll > ol")
    await expect
      .poll(() => scroll.evaluate((ol) => ol.scrollWidth > ol.clientWidth))
      .toBe(true)
    const levels = await root
      .locator(".ui-overflow-shrink > ol > li > :not(.ui-separator)")
      .evaluateAll((elements) =>
        elements.map((element) => element.scrollWidth > element.clientWidth),
      )
    expect(levels).toHaveLength(5)
    expect(levels[0]).toBe(false)
    expect(levels.at(-1)).toBe(false)
    expect(levels.slice(1, -1)).toContain(true)
    const shrink = root.locator(".ui-overflow-shrink > ol")
    expect(
      await shrink.evaluate((ol) => ol.scrollWidth <= ol.clientWidth),
    ).toBe(true)
  },
  ["html"],
)

interaction(
  "breadcrumb",
  "OverflowMenu",
  "breadcrumb overflow menu collapses the middle levels into a menu",
  async ({ root }) => {
    const long = root.getByRole("navigation", { name: "Fog Five breadcrumb" })
    const trail = long.locator(":scope > ol > li > :is(a, span)")
    await expect(trail).toHaveText([
      "Marketplace",
      "Basses",
      "Five-string",
      "Fretless",
      "Fog Five",
    ])
    const visible = await trail.evaluateAll((levels) =>
      levels.flatMap((level) =>
        level.checkVisibility() ? [level.textContent] : [],
      ),
    )
    expect(visible).toEqual(["Marketplace", "Fretless", "Fog Five"])

    const button = long.getByRole("button", { name: "More levels" })
    const menu = long.locator(".ui-menu")
    await expect(button).toBeVisible()
    await expect(menu).toBeHidden()
    await button.click()
    await expect(menu).toBeVisible()
    await expect(menu.getByRole("link")).toHaveText(["Basses", "Five-string"])
    await button.click()
    await expect(menu).toBeHidden()

    const short = root.getByRole("navigation", { name: "Jam night breadcrumb" })
    await expect(short.getByRole("button")).toHaveCount(0)
    await expect(short.getByRole("link")).toHaveText([
      "Groups",
      "Low End Society",
    ])
    await expect(short.getByRole("link").first()).toBeVisible()
    await expect(short.getByRole("link").last()).toBeVisible()
  },
)

interaction(
  "breadcrumb",
  "OverflowMenuParts",
  "breadcrumb overflow menu hides the levels a hand-written menu item holds",
  async ({ root }) => {
    const nav = root.getByRole("navigation", { name: "Tour breadcrumb" })
    await expect(nav.getByRole("link")).toHaveText(["Groups", "Spring tour"])
    await nav.getByRole("button", { name: "More levels" }).click()
    await expect(nav.locator(".ui-menu").getByRole("link")).toHaveText([
      "Low End Society",
      "Events",
    ])
  },
)

interaction(
  "checkbox",
  "FieldGroupBinding",
  "checkbox group binds the checked values",
  async ({ root }) => {
    const updates = root.getByRole("checkbox", { name: "Bassbook news" })
    const events = root.getByRole("checkbox", { name: "Events" })
    const selection = root.getByText(/Selected:/)

    await expect(updates).toBeChecked()
    await expect(selection).toHaveText("Selected: updates")
    await root.getByText("Events", { exact: true }).click()
    await expect(events).toBeChecked()
    await expect(selection).toHaveText("Selected: updates, events")
    await root.getByText("Bassbook news", { exact: true }).click()
    await expect(updates).not.toBeChecked()
    await expect(selection).toHaveText("Selected: events")
    await root.getByText("Bassbook news", { exact: true }).click()
    await expect(updates).toBeChecked()
    await expect(selection).toHaveText("Selected: updates, events")

    await root.getByRole("button", { name: "Reset" }).click()
    await expect(updates).toBeChecked()
    await expect(events).not.toBeChecked()
    await expect(selection).toHaveText("Selected: updates")
  },
)

interaction(
  "checkbox",
  "Indeterminate",
  "a select all checkbox is indeterminate while some children are checked",
  async ({ root }) => {
    const all = root.getByRole("checkbox", { name: "All notifications" })
    const children = root.locator(
      ".ui-field-group input:not([data-select-all])",
    )
    const indeterminate = () =>
      all.evaluate((input) => (input as HTMLInputElement).indeterminate)

    await expect.poll(indeterminate).toBe(true)
    await expect(all).not.toBeChecked()

    await root.getByText("All notifications", { exact: true }).click()
    await expect.poll(indeterminate).toBe(false)
    await expect(all).toBeChecked()
    for (const child of await children.all()) await expect(child).toBeChecked()

    await root.getByText("Push", { exact: true }).click()
    await expect.poll(indeterminate).toBe(true)
    await expect(all).not.toBeChecked()

    await root.getByText("Push", { exact: true }).click()
    await expect.poll(indeterminate).toBe(false)
    await expect(all).toBeChecked()

    await root.getByText("All notifications", { exact: true }).click()
    await expect(all).not.toBeChecked()
    for (const child of await children.all()) {
      await expect(child).not.toBeChecked()
    }
  },
)

interaction(
  "checkbox",
  "Indeterminate",
  "select all leaves out a checkbox in a disabled fieldset",
  async ({ root }) => {
    const all = root.getByRole("checkbox", { name: "All notifications" })
    const sms = root.getByRole("checkbox", { name: "SMS" })

    await root.locator(".ui-field-group").evaluate((group) => {
      const fieldset = document.createElement("fieldset")
      fieldset.disabled = true
      fieldset.append(group.lastElementChild!)
      group.append(fieldset)
    })
    await expect(sms).toBeDisabled()

    await root.getByText("All notifications", { exact: true }).click()
    await expect(all).toBeChecked()
    await expect(all).toHaveJSProperty("indeterminate", false)
    await expect(sms).not.toBeChecked()
  },
)

interaction(
  "checkbox",
  "Indeterminate",
  "select all follows its checkboxes back after a form reset",
  async ({ page, root }) => {
    const all = root.getByRole("checkbox", { name: "All notifications" })
    await root.getByRole("checkbox").evaluateAll((inputs) => {
      const form = document.createElement("form")
      form.id = "select-all-reset"
      document.body.append(form)
      for (const input of inputs) input.setAttribute("form", form.id)
    })

    await root.getByText("All notifications", { exact: true }).click()
    await expect(all).toBeChecked()
    await expect(all).toHaveJSProperty("indeterminate", false)

    await page.evaluate(() =>
      document.querySelector<HTMLFormElement>("#select-all-reset")!.reset(),
    )
    await expect(root.getByRole("checkbox", { name: "Email" })).toBeChecked()
    await expect(root.getByRole("checkbox", { name: "Push" })).not.toBeChecked()
    await expect(all).toHaveJSProperty("indeterminate", true)
    await expect(all).not.toBeChecked()
  },
)

interaction(
  "checkbox",
  "Validation",
  "a required checkbox only looks invalid once the user unchecks it",
  async ({ page, root }) => {
    const input = root.getByRole("checkbox").first()
    const border = () => computed(input, "border-block-start-color")
    const invalid = await resolveColor(input, "var(--ui-invalid)")

    await expect(input).toHaveAttribute("required")
    expect(await border()).not.toBe(invalid)
    await input.focus()
    await page.keyboard.press("Space")
    await expect(input).toBeChecked()
    await page.keyboard.press("Space")
    await expect(input).not.toBeChecked()
    await expect.poll(border).toBe(invalid)
  },
)

interaction(
  "dialog",
  "Basics",
  "dialog keeps Tab off the page behind it and closes with Escape",
  async ({ page, root }) => {
    const trigger = root.getByRole("button", { name: "Open dialog" })
    const dialog = root.locator("dialog")

    await trigger.click()
    await expect(dialog).toBeVisible()
    await expectFocusWithin(dialog)

    const buttons = dialog.getByRole("button")
    const count = await buttons.count()
    for (let press = 1; press <= 2 * (count + 1); press++) {
      await page.keyboard.press("Tab")
      const behind = await dialog.evaluate((element) => {
        const active = document.activeElement
        return active !== document.body && !element.contains(active)
      })
      expect(behind, `Tab ${press} lands behind the dialog`).toBe(false)
    }

    await buttons.first().focus()
    for (let index = 1; index < count; index++) {
      await page.keyboard.press("Tab")
      await expect(
        buttons.nth(index),
        "Tab moves to the next button",
      ).toBeFocused()
    }

    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  },
)

interaction(
  "dialog",
  "Basics",
  "dialog closes from its actions and returns focus",
  async ({ root }) => {
    const trigger = root.getByRole("button", { name: "Open dialog" })
    const dialog = root.locator("dialog")

    await trigger.click()
    await dialog.getByRole("button", { name: "Not now" }).click()
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  },
)

const ringInsideContent = (ring: Locator) =>
  ring.evaluate((element) => {
    const style = getComputedStyle(element)
    const reach = Math.max(
      0,
      parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth),
    )
    const box = element.getBoundingClientRect()
    const content = element.closest(".ui-content")!.getBoundingClientRect()
    return {
      inside:
        box.top - reach >= content.top - 0.5 &&
        box.bottom + reach <= content.bottom + 0.5,
      style: style.outlineStyle,
    }
  })

for (const component of ["dialog", "drawer"]) {
  test(`html ${component} content keeps every focus ring visible and whole`, async ({
    page,
  }) => {
    await openFixture(page, "html", component)
    await page.evaluate((className) => {
      document.body.insertAdjacentHTML(
        "beforeend",
        `<dialog aria-label="Rings" class="${className}" id="rings">
          <div class="ui-header"><h2>Rings</h2></div>
          <div class="ui-content">
            <label class="ui-radio">
              <input checked type="radio" /><span class="ui-label">Radio</span>
            </label>
            <label class="ui-checkbox ui-card">
              <input checked type="checkbox" /><span class="ui-label">Card</span>
            </label>
            <div class="ui-field">
              <label class="ui-label" for="rings-field">Field</label>
              <span class="ui-field-container">
                <input id="rings-field" type="text" />
              </span>
              <div class="ui-bottom">
                <button class="ui-button ui-filled" type="button">Check</button>
              </div>
            </div>
            <label class="ui-checkbox">
              <input checked type="checkbox" /><span class="ui-label">Checkbox</span>
            </label>
            <label class="ui-switch">
              <input checked role="switch" type="checkbox" /><span class="ui-label">Switch</span>
            </label>
          </div>
          <div class="ui-footer"><button class="ui-button">Close</button></div>
        </dialog>`,
      )
      document.querySelector<HTMLDialogElement>("#rings")!.showModal()
    }, `ui-${component}`)
    const dialog = page.locator("#rings")
    const content = dialog.locator(".ui-content")
    await settle(dialog)

    const offset = async (control: Locator, ring = control) => {
      await control.evaluate((element) =>
        (element as HTMLElement).focus({ focusVisible: true } as FocusOptions),
      )
      await settle(dialog)
      expect(await ringInsideContent(ring)).toEqual({
        inside: true,
        style: "solid",
      })
      return parseFloat(await computed(ring, "outline-offset"))
    }

    for (const control of [
      content.getByRole("radio"),
      content.getByRole("button", { name: "Check" }),
      content.getByRole("checkbox", { name: "Checkbox" }),
      content.getByRole("switch"),
    ]) {
      expect(await offset(control), `${control}`).toBeGreaterThanOrEqual(0)
    }
    expect(
      await offset(
        content.getByRole("textbox"),
        content.locator(".ui-field-container"),
      ),
    ).toBeLessThan(0)
    expect(
      await offset(
        content.getByRole("checkbox", { name: "Card" }),
        content.locator(".ui-card"),
      ),
    ).toBeLessThan(0)
  })
}

interaction(
  "dialog",
  "Form",
  "a checkbox at the bottom of the content draws its focus ring inside the scroll box",
  async ({ page, root }) => {
    await root.getByRole("button", { name: "New setlist" }).click()
    const dialog = root.locator("dialog")
    await expect(dialog).toBeVisible()
    const shared = dialog.getByRole("checkbox", {
      name: "Share with the band",
    })

    await dialog.getByRole("textbox", { name: "Name" }).focus()
    await page.keyboard.press("Tab")
    await expect(shared).toBeFocused()
    await settle(dialog)
    expect(await ringInsideContent(shared)).toEqual({
      inside: true,
      style: "solid",
    })
  },
)

interaction(
  "dialog",
  "CloseButton",
  "a header outside its dialog closes the dialog that commandfor names and returns focus",
  async ({ root }) => {
    const trigger = root.getByRole("button", { name: "Show release notes" })
    const dialog = root.locator("dialog")

    await trigger.click()
    await expect(dialog).toBeVisible()
    await dialog.getByRole("button", { name: "Close" }).click()
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  },
)

interaction(
  "drawer",
  "Basics",
  "drawer opens and closes with Escape",
  async ({ page, root }) => {
    const trigger = root.getByRole("button", { name: "Inline Start" })

    await trigger.click()
    const drawer = root.locator("dialog[open]")
    await expect(drawer).toBeVisible()
    await expectFocusWithin(drawer)

    await page.keyboard.press("Escape")
    await expect(drawer).toHaveCount(0)
    await expect(trigger).toBeFocused()
  },
)

interaction(
  "drawer",
  "Basics",
  "a drawer with closeOnNavigate closes when the page navigates, and one without stays open",
  async ({ page, root }) => {
    await needs(page, "the Navigation API", () => "navigation" in window)
    await root.getByRole("button", { name: "Inline start" }).click()
    const menu = root.locator("dialog#drawer-basics-1")
    await expect(menu).toHaveAttribute("open")
    await menu.getByRole("link", { name: "My bands" }).click()
    await expect(menu).not.toHaveAttribute("open")

    await root.getByRole("button", { name: "Inline end" }).click()
    const details = root.locator("dialog#drawer-basics-2")
    await expect(details).toHaveAttribute("open")
    await page.evaluate(() => history.pushState({}, "", "elsewhere/"))
    await expect(details).toHaveAttribute("open")
  },
)

interaction(
  "drawer",
  "CloseButton",
  "a header outside its drawer closes the dialog that commandfor names and returns focus",
  async ({ root }) => {
    const trigger = root.getByRole("button", { name: "Show filters" })
    const dialog = root.locator("dialog")

    await trigger.click()
    await expect(dialog).toBeVisible()
    await dialog.getByRole("button", { name: "Close" }).click()
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  },
)

interaction(
  "drawer",
  "NonModal",
  "a modal drawer locks the page scroll, and a non-modal one only with scrollLock",
  async ({ page, root }) => {
    const pageScroll = () => computed(page.locator("html"), "overflow-y")
    const basics = page.locator('[data-example="Basics"]')
    const menu = basics.locator("dialog#drawer-basics-1")

    await basics.getByRole("button", { name: "Inline start" }).click()
    await expect(menu).toHaveAttribute("open")
    await expect.poll(pageScroll, "a modal drawer locks the page").toBe("clip")
    await page.keyboard.press("Escape")
    await expect(menu).not.toHaveAttribute("open")
    await expect.poll(pageScroll).not.toBe("clip")

    await basics.getByRole("button", { name: "Inline end" }).click()
    const details = basics.locator("dialog#drawer-basics-2")
    await expect(details).toHaveAttribute("open")
    await expect
      .poll(pageScroll, "a transparent backdrop keeps a wide page scrollable")
      .not.toBe("clip")
    await page.keyboard.press("Escape")
    await expect(details).not.toHaveAttribute("open")

    await menu.evaluate((dialog: HTMLDialogElement) => dialog.show())
    await expect(menu).toHaveAttribute("open")
    await expect
      .poll(pageScroll, "a non-modal drawer without scrollLock leaves it")
      .not.toBe("clip")
    await menu.evaluate((dialog: HTMLDialogElement) => dialog.close())
    await expect(menu).not.toHaveAttribute("open")

    await root.getByRole("button", { name: "Show folders" }).click()
    const folders = root.locator("dialog#drawer-non-modal-1")
    await expect(folders).toHaveAttribute("open")
    expect(await folders.evaluate((dialog) => dialog.matches(":modal"))).toBe(
      false,
    )
    await expect
      .poll(pageScroll, "scrollLock locks it behind a non-modal drawer")
      .toBe("clip")
  },
)

for (const component of ["dialog", "drawer"]) {
  test(`html non-modal ${component} stays over positioned content after it`, async ({
    page,
  }) => {
    await openFixture(page, "html", component)
    const hit = await page.evaluate(async (className) => {
      const dialog = document.createElement("dialog")
      dialog.className = className
      dialog.textContent = "Uploads"
      const cover = document.createElement("div")
      cover.style.cssText = "inset: 0; position: fixed"
      document.body.append(dialog, cover)
      dialog.show()
      await Promise.all(
        dialog.getAnimations().map((animation) => animation.finished),
      )
      const box = dialog.getBoundingClientRect()
      return dialog.contains(
        document.elementFromPoint(
          box.left + box.width / 2,
          box.top + box.height / 2,
        ),
      )
    }, `ui-${component}`)
    expect(hit).toBe(true)
  })
}

const clickBackdrop = async (page: Page, dialog: Locator) => {
  const box = (await dialog.boundingBox())!
  const { height, width } = page.viewportSize()!
  await page.mouse.click(
    box.x > width / 2 ? 5 : width - 5,
    Math.min(height - 5, box.y + box.height / 2),
  )
}

// A phone held sideways: a notch on the left, a smaller one on the right and
// a home indicator. Chromium emulates the insets without viewport-fit=cover.
const SAFE_AREA = { bottom: 21, left: 47, right: 30, top: 20 }
const NO_SAFE_AREA = { bottom: 0, left: 0, right: 0, top: 0 }

const setSafeArea = (cdp: CDPSession, insets: typeof SAFE_AREA) =>
  cdp.send("Emulation.setSafeAreaInsetsOverride", { insets })

// How far the box moves in from each edge of the viewport once the insets apply.
const insetBy = async (cdp: CDPSession, measure: () => Promise<DOMRect>) => {
  await setSafeArea(cdp, NO_SAFE_AREA)
  const before = await measure()
  await setSafeArea(cdp, SAFE_AREA)
  const after = await measure()
  await setSafeArea(cdp, NO_SAFE_AREA)
  return {
    bottom: before.bottom - after.bottom,
    left: after.left - before.left,
    right: before.right - after.right,
    top: after.top - before.top,
  }
}

test("html drawer pads each side on a screen edge by the safe area", async ({
  browserName,
  page,
}) => {
  test.skip(browserName !== "chromium", "only Chromium emulates safe areas")
  await page.setViewportSize({ height: 400, width: 700 })
  const cdp = await page.context().newCDPSession(page)
  await openFixture(page, "html", "drawer")
  const root = page.locator('[data-example="Basics"]')
  // The parts inside the drawer, which have to stay clear.
  const content = (drawer: Locator) => () =>
    drawer.evaluate((element) => {
      const boxes = [...element.children].map((child) =>
        child.getBoundingClientRect(),
      )
      const top = Math.min(...boxes.map((box) => box.top))
      const left = Math.min(...boxes.map((box) => box.left))
      return new DOMRect(
        left,
        top,
        Math.max(...boxes.map((box) => box.right)) - left,
        Math.max(...boxes.map((box) => box.bottom)) - top,
      )
    })
  const { bottom, left, right, top } = SAFE_AREA
  const sides = [
    ["Inline start", { bottom, left, right: 0, top }],
    ["Inline end", { bottom, left: 0, right, top }],
    ["Block start", { bottom: 0, left, right, top }],
    ["Block end", { bottom, left, right, top: 0 }],
  ] as const
  for (const [name, expected] of sides) {
    await root.getByRole("button", { exact: true, name }).click()
    const drawer = root.locator("dialog[open]")
    await settle(drawer)
    expect(await insetBy(cdp, content(drawer)), name).toEqual(expected)
    await page.keyboard.press("Escape")
    await expect(drawer).toHaveCount(0)
  }

  // Right to left, the inline start is the right edge.
  await page.evaluate(() => (document.documentElement.dir = "rtl"))
  await root.getByRole("button", { exact: true, name: "Inline start" }).click()
  const drawer = root.locator("dialog[open]")
  await settle(drawer)
  expect(await insetBy(cdp, content(drawer))).toEqual({
    bottom,
    left: 0,
    right,
    top,
  })
})

test("html toaster measures its insets from the safe area", async ({
  browserName,
  page,
}) => {
  test.skip(browserName !== "chromium", "only Chromium emulates safe areas")
  await page.setViewportSize({ height: 400, width: 700 })
  const cdp = await page.context().newCDPSession(page)
  await openFixture(page, "html", "toast")
  await page.waitForFunction(() => customElements.get("opui-toaster"))
  const root = page.locator('[data-example="Position"]')
  const { bottom, left, right, top } = SAFE_AREA
  const stack = (name: string) => () =>
    root
      .locator("opui-toaster ol")
      .filter({ hasText: name })
      .evaluate((element) => element.getBoundingClientRect())
  for (const [name, check] of [
    ["Top start", { left, top }],
    ["Bottom end", { bottom, right }],
  ] as const) {
    await root.getByRole("button", { exact: true, name }).click()
    expect(await insetBy(cdp, stack(name)), name).toMatchObject(check)
  }

  // Centered in the safe area, between the two notches.
  await root.getByRole("button", { exact: true, name: "Bottom center" }).click()
  const moved = await insetBy(cdp, stack("Bottom center"))
  expect(moved.bottom).toBe(bottom)
  expect(moved.left).toBe((left - right) / 2)
})

test("a click-through toast lets a click through its text, and its close button works", async ({
  page,
}) => {
  await openFixture(page, "html", "toast")
  await page.waitForFunction(() => customElements.get("opui-toaster"))
  const toaster = page.locator('[data-example="ClickThrough"] opui-toaster')
  const toast = toaster.getByRole("listitem")
  const passes = () =>
    toast.evaluate((element) => {
      const { height, left, top } = element.getBoundingClientRect()
      const under = document.elementFromPoint(left + 24, top + height / 2)
      return !element.contains(under)
    })
  await toaster.evaluate((element: ToasterElement) => {
    element.show("Tap the woodpile", { duration: Infinity })
  })
  await settle(toast)
  expect(await passes()).toBe(true)
  await toaster.evaluate((element) => {
    element.classList.remove("ui-click-through")
  })
  expect(await passes()).toBe(false)
  await toaster.evaluate((element) => {
    element.classList.add("ui-click-through")
  })
  await toast.getByRole("button", { name: "Close" }).click()
  await expect(toast).toHaveCount(0)
})

test("a toast in a container sits inside it, also once the page scrolls", async ({
  page,
}) => {
  await openFixture(page, "html", "toast")
  await needs(page, "position-area", () =>
    CSS.supports("position-area: center"),
  )
  await page.waitForFunction(() => customElements.get("opui-toaster"))
  const example = page.locator('[data-example="Container"]')
  const stage = example.locator(".toast-stage")
  const toast = example.locator("opui-toaster").getByRole("listitem")
  await stage.scrollIntoViewIfNeeded()
  await example.locator("opui-toaster").evaluate((element: ToasterElement) => {
    element.show("Checkpoint reached", { duration: Infinity })
  })
  await settle(toast)
  const offsets = async () => {
    const outer = (await stage.boundingBox())!
    const inner = (await toast.boundingBox())!
    return {
      bottom: outer.y + outer.height - inner.y - inner.height,
      center: inner.x + inner.width / 2 - outer.x - outer.width / 2,
      top: outer.y,
    }
  }
  const before = await offsets()
  expect(before.bottom).toBeGreaterThan(0)
  expect(before.bottom).toBeLessThan(40)
  expect(Math.abs(before.center)).toBeLessThan(1)
  await page.evaluate(() => scrollBy(0, 40))
  await expect.poll(async () => (await offsets()).top).not.toBe(before.top)
  const after = await offsets()
  expect(after.bottom).toBeCloseTo(before.bottom, 0)
  expect(after.center).toBeCloseTo(before.center, 0)
})

for (const [content, scrolls] of [
  ["a page too short to scroll", false],
  ["a page that scrolls", true],
] as const) {
  test(`${content} keeps its width when a modal dialog opens, with scrollbars that take room`, async ({
    baseURL,
    browserName,
    launchOptions,
    playwright,
  }) => {
    test.skip(
      browserName !== "chromium",
      "only Chromium shows scrollbars that take room here",
    )
    const browser = await playwright.chromium.launch({
      ...launchOptions,
      ignoreDefaultArgs: ["--hide-scrollbars"],
    })
    const page = await browser.newPage({ baseURL })
    await openFixture(page, "html", "dialog")
    const { closed, open, room } = await page.evaluate(async (long) => {
      const dialog = document.querySelector("dialog.ui-dialog")!
      document.body.replaceChildren(dialog)
      document.body.style.minBlockSize = long ? "200vb" : "0"
      const width = () => document.body.getBoundingClientRect().width
      const closed = width()
      await new Promise(requestAnimationFrame)
      const open = new Set<number>()
      new ResizeObserver(() => open.add(width())).observe(document.body)
      ;(dialog as HTMLDialogElement).showModal()
      for (let frame = 0; frame < 5; frame++) {
        await new Promise(requestAnimationFrame)
      }
      return { closed, open: [...open], room: innerWidth - closed }
    }, scrolls)
    await browser.close()
    expect(room > 0).toBe(scrolls)
    expect(open).toEqual([closed])
  })
}

const showToasts = (page: Page) =>
  page
    .locator('[data-example="Severities"] opui-toaster')
    .evaluate((element: ToasterElement) => {
      element.setAttribute("limit", "6")
      const severities = [
        "critical",
        "info",
        "neutral",
        "success",
        "warning",
      ] as const
      element.show("default", { duration: Infinity })
      for (const severity of severities) {
        element.show(severity, { duration: Infinity, severity })
      }
      return ["default", ...severities]
    })

for (const scheme of ["dark", "light"]) {
  test(`a toast's edge reaches 3:1 on the page and on a card (${scheme})`, async ({
    page,
  }) => {
    await openFixture(page, "html", "toast")
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    await page.evaluate((name) => {
      document.documentElement.className = `ui-${name}`
    }, scheme)
    for (const name of await showToasts(page)) {
      const toast = page.getByRole("listitem").filter({ hasText: name })
      const edge = await computed(toast, "border-block-start-color")
      for (const surface of ["--ui-surface", "--ui-surface-raised"]) {
        expect(
          await contrast(toast, edge, `var(${surface})`),
          `${name} on ${surface}`,
        ).toBeGreaterThanOrEqual(3)
      }
    }
  })
}

for (const theme of ["bootstrap", "brutalist", "govuk", "shadcn"]) {
  test(`a toast keeps the callout's edge in the ${theme} theme`, async ({
    page,
  }) => {
    await openFixture(page, "html", "toast")
    await page.addStyleTag({ path: `packages/opui/themes/${theme}.css` })
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    for (const name of await showToasts(page)) {
      const toast = page.getByRole("listitem").filter({ hasText: name })
      const edge = await toast.evaluate((element) => {
        const callout = document.createElement("div")
        callout.className = element.className
        element.closest("section")!.append(callout)
        return getComputedStyle(callout).borderBlockStartColor
      })
      expect(await computed(toast, "border-block-start-color"), name).toBe(edge)
    }
  })
}

test.describe("drawer swipe", () => {
  test.use({ hasTouch: true })

  // A finger on `target` that moves `by` a share of the drawer's height,
  // in `steps` moves `pause` milliseconds apart, then lifts. Each touch
  // carries its time, so the speed the script measures is the one asked
  // for, however long CDP takes to deliver the touches.
  const swipe = async (
    page: Page,
    cdp: CDPSession,
    target: Locator,
    drawer: Locator,
    by: number,
    pause = 16,
    steps = 8,
  ) => {
    const box = (await target.boundingBox())!
    const { height } = (await drawer.boundingBox())!
    const x = box.x + box.width / 2
    const y = box.y + Math.min(box.height / 2, 12)
    const start = Date.now() / 1000
    const touch = (
      type: "touchEnd" | "touchMove" | "touchStart",
      step: number,
      touchPoints: { x: number; y: number }[],
    ) =>
      cdp.send("Input.dispatchTouchEvent", {
        timestamp: start + (pause * step) / 1000,
        touchPoints,
        type,
      })
    const at = (step: number) => [{ x, y: y + (height * by * step) / steps }]
    await touch("touchStart", 0, at(0))
    for (let step = 1; step <= steps; step++) {
      await page.waitForTimeout(pause)
      await touch("touchMove", step, at(step))
    }
    await touch("touchEnd", steps, [])
  }

  test("html drawer at the block start or end closes with a swipe of its header or a marked element", async ({
    browserName,
    page,
  }) => {
    test.skip(browserName !== "chromium", "touch input goes through CDP")
    const cdp = await page.context().newCDPSession(page)
    await openFixture(page, "html", "drawer")
    const root = page.locator('[data-example="Basics"]')
    const drawer = root.locator("dialog[open]")
    const open = async (name: string) => {
      await root.getByRole("button", { exact: true, name }).click()
      await settle(drawer)
      return (await drawer.boundingBox())!.y
    }
    const settledAt = async (top: number) => {
      await expect.poll(async () => (await drawer.boundingBox())?.y).toBe(top)
      expect(
        await drawer.evaluate((element) =>
          (element as HTMLElement).style.getPropertyValue("--_swipe-offset"),
        ),
      ).toBe("")
    }

    // A short, slow drag settles back.
    const top = await open("Block end")
    await swipe(page, cdp, drawer.locator(".ui-header"), drawer, 0.1, 60)
    await settledAt(top)

    // The content scrolls and never moves the drawer.
    await swipe(page, cdp, drawer.locator(".ui-content"), drawer, 0.6, 60)
    await settledAt(top)

    // Past a quarter, it closes.
    await swipe(page, cdp, drawer.locator(".ui-header"), drawer, 0.6, 60)
    await expect(drawer).toHaveCount(0)

    // So does a short flick.
    await open("Block end")
    await swipe(page, cdp, drawer.locator(".ui-header"), drawer, 0.15, 16, 2)
    await expect(drawer).toHaveCount(0)

    // A drawer at the block start closes toward the top.
    const above = await open("Block start")
    await swipe(page, cdp, drawer.locator(".ui-header"), drawer, 0.1, 60)
    await settledAt(above)
    await swipe(page, cdp, drawer.locator(".ui-header"), drawer, -0.6, 60)
    await expect(drawer).toHaveCount(0)

    // It's a close request: a cancel listener keeps the drawer open.
    await open("Block end")
    await drawer.evaluate((element) =>
      element.addEventListener("cancel", (event) => event.preventDefault(), {
        once: true,
      }),
    )
    await swipe(page, cdp, drawer.locator(".ui-header"), drawer, 0.6, 60)
    await settledAt(top)
    await page.keyboard.press("Escape")
    await expect(drawer).toHaveCount(0)

    // An element marked data-drawer-swipe starts the swipe too, also when
    // it takes focus itself. A control inside it stays a control.
    await open("Block end")
    await drawer.locator(".ui-content").evaluate((element) => {
      element.setAttribute("data-drawer-swipe", "")
      element.setAttribute("tabindex", "0")
      element.insertAdjacentHTML(
        "afterbegin",
        '<button style="display: block; inline-size: 100%" type="button">Stay</button>',
      )
    })
    expect(
      await drawer
        .locator(".ui-content")
        .evaluate((element) => getComputedStyle(element).touchAction),
    ).toBe("pan-x pinch-zoom")
    await swipe(
      page,
      cdp,
      drawer.getByRole("button", { name: "Stay" }),
      drawer,
      0.6,
      60,
    )
    await settledAt(top)
    await drawer
      .getByRole("button", { name: "Stay" })
      .evaluate((element) => element.remove())
    await swipe(page, cdp, drawer.locator(".ui-content"), drawer, 0.1, 60)
    await settledAt(top)
    await swipe(page, cdp, drawer.locator(".ui-content"), drawer, 0.6, 60)
    await expect(drawer).toHaveCount(0)
    await root
      .locator("dialog.ui-block-end .ui-content")
      .evaluate((element) => element.removeAttribute("data-drawer-swipe"))

    // closedby="none" turns it off.
    const blockEnd = root.locator("dialog.ui-block-end")
    await blockEnd.evaluate((element) =>
      element.setAttribute("closedby", "none"),
    )
    await open("Block end")
    await swipe(page, cdp, drawer.locator(".ui-header"), drawer, 0.6, 60)
    await settledAt(top)
  })
})

for (const component of ["dialog", "drawer"]) {
  interaction(
    component,
    "CloseBehaviors",
    `${component} closes the way its closedby says`,
    async ({ page, root }) => {
      await needs(
        page,
        "the closedby attribute on dialog",
        () => "closedBy" in HTMLDialogElement.prototype,
      )
      const trigger = root.getByRole("button", { name: /^Open / })
      const dialog = root.locator("dialog")
      const open = async (closedby: string) => {
        await trigger.click()
        await expect(dialog).toBeVisible()
        await dialog.getByText(closedby, { exact: true }).click()
        await expect(dialog).toHaveAttribute("closedby", closedby)
      }

      await open("any")
      await page.keyboard.press("Escape")
      await expect(dialog).toBeHidden()
      await open("any")
      await clickBackdrop(page, dialog)
      await expect(dialog).toBeHidden()

      await open("closerequest")
      await clickBackdrop(page, dialog)
      await expect(dialog).toBeVisible()
      await page.keyboard.press("Escape")
      await expect(dialog).toBeHidden()

      await open("none")
      await clickBackdrop(page, dialog)
      await page.keyboard.press("Escape")
      await expect(dialog).toBeVisible()
      await dialog.getByRole("button", { name: "Close manually" }).click()
      await expect(dialog).toBeHidden()
    },
  )
}

interaction(
  "radio",
  "FieldGroupBinding",
  "radio group binds the selected value and resets",
  async ({ root }) => {
    const basic = root.getByRole("radio", { name: "Basic" })
    const gold = root.getByRole("radio", { name: "Gold" })
    const selection = root.getByText(/Selected:/)

    await expect(basic).toBeChecked()
    await root.getByText("Gold", { exact: true }).click()
    await expect(gold).toBeChecked()
    await expect(selection).toHaveText("Selected: gold")
    await root.getByText("Basic", { exact: true }).click()
    await expect(basic).toBeChecked()
    await expect(selection).toHaveText("Selected: basic")
    await root.getByText("Gold", { exact: true }).click()
    await expect(gold).toBeChecked()

    await root.getByRole("button", { name: "Reset" }).click()
    await expect(basic).toBeChecked()
    await expect(gold).not.toBeChecked()
    await expect(selection).toHaveText("Selected: basic")
  },
)

interaction(
  "radio",
  "FieldGroupControlled",
  "checked-driven radios follow the state and reset",
  async ({ root }) => {
    const standard = root.getByRole("radio", { name: "Standard" })
    const express = root.getByRole("radio", { name: "Express" })
    const selection = root.getByText(/Selected:/)

    await expect(standard).toBeChecked()
    for (const name of ["Express", "Standard", "Express"]) {
      await root.getByText(name, { exact: true }).click()
    }
    await expect(express).toBeChecked()
    await expect(standard).not.toBeChecked()
    await expect(selection).toHaveText("Selected: express")

    await root.getByRole("button", { name: "Reset" }).click()
    await expect(standard).toBeChecked()
    await expect(express).not.toBeChecked()
    await expect(selection).toHaveText("Selected: standard")
  },
)

interaction(
  "range",
  "Basics",
  "range moves with the keyboard",
  async ({ page, root }) => {
    const slider = root.getByRole("slider", { name: "Volume" })
    const before = Number(await slider.inputValue())

    await slider.focus()
    await page.keyboard.press("ArrowRight")
    await expect(slider).toHaveValue(String(before + 1))
    await page.keyboard.press("End")
    await expect(slider).toHaveValue("100")
  },
)

interaction(
  "range",
  "TickMarksLabels",
  "range steps from tick to tick and names its value with the label of the tick at it",
  async ({ page, root }) => {
    const quality = root.getByRole("slider", { name: "Quality" })
    const opacity = root.getByRole("slider", { name: "Opacity" })

    await expect(quality).toHaveAttribute("aria-valuetext", "Medium")
    await quality.focus()
    await page.keyboard.press("ArrowRight")
    await expect(quality).toHaveValue("2")
    await expect(quality).toHaveAttribute("aria-valuetext", "High")
    await expect(opacity).toHaveValue("50")
    await expect(opacity).toHaveAttribute("aria-valuetext", "50%")
    await opacity.focus()
    await page.keyboard.press("ArrowRight")
    await expect(opacity).toHaveValue("75")
    await expect(opacity).toHaveAttribute("aria-valuetext", "75%")
  },
)

interaction(
  "select",
  "Preselected",
  "select picks an option with the keyboard",
  async ({ page, root }) => {
    test.skip(
      test.info().project.name === "firefox" &&
        !(await page.evaluate(() => CSS.supports("appearance", "base-select"))),
      "Firefox's native select picker ignores synthesized keys",
    )
    const select = root.locator("select").first()

    await select.focus()
    await page.keyboard.press("Space")
    await expect
      .poll(() => select.evaluate((el) => el.matches(":open")))
      .toBe(true)
    const before = await select.inputValue()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await expect.poll(() => select.inputValue()).not.toBe(before)
    await expect
      .poll(() => select.evaluate((el) => el.matches(":open")))
      .toBe(false)
  },
)

interaction(
  "select",
  "Preselected",
  "select keeps its padding when a script adds the button",
  async ({ root }) => {
    const { expected, padding } = await root
      .locator("select")
      .first()
      .evaluate((select) => {
        if (!select.querySelector("button")) {
          select.prepend(document.createElement("button"))
        }
        const text = CSS.supports("appearance", "base-select")
          ? select.querySelector("button")!
          : select
        const probe = document.createElement("div")
        probe.style.paddingInlineStart = "var(--_field-padding-inline)"
        select.parentElement!.append(probe)
        const expected = getComputedStyle(probe).paddingInlineStart
        probe.remove()
        return { expected, padding: getComputedStyle(text).paddingInlineStart }
      })
    expect(expected).not.toBe("0px")
    expect(padding).toBe(expected)
  },
  ["html"],
)

interaction(
  "select",
  "Preselected",
  "select starts on its preselected option and follows a new pick",
  async ({ root }) => {
    const role = root.locator("select").nth(0)
    const band = root.locator("select").nth(1)

    await expect(role).toHaveValue("bass")
    await expect(band).toHaveValue("bassists-anonymous")
    await role.selectOption("tambourine")
    await expect(role).toHaveValue("tambourine")
  },
)

interaction(
  "select",
  "Multiple",
  "a multiple select picks several options in its picker and dims its disabled one",
  async ({ page, root }) => {
    const select = root.locator("select")
    const option = (name: string) =>
      select.locator(":scope > option", { hasText: name })
    const transparent = "rgba(0, 0, 0, 0)"
    const values = () =>
      select.evaluate((element: HTMLSelectElement) =>
        [...element.selectedOptions].map((item) => item.value),
      )
    const isOpen = () => select.evaluate((element) => element.matches(":open"))

    await expect(select).toHaveJSProperty("multiple", true)
    expect(await values()).toEqual(["dk", "no"])
    for (const name of ["Denmark", "Norway"]) {
      expect(await computed(option(name), "background-color")).not.toBe(
        transparent,
      )
    }
    expect(await computed(option("Finland"), "background-color")).toBe(
      transparent,
    )
    expect(await computed(option("Finland"), "padding-inline-start")).not.toBe(
      "0px",
    )
    expect(Number(await computed(option("Iceland"), "opacity"))).toBeLessThan(1)

    await select.click()
    const open = await isOpen()
    if (page.context().browser()?.browserType().name() === "chromium") {
      expect(open, "Chromium opens the picker of a multiple select").toBe(true)
    }
    if (!open) {
      expect(
        await select.evaluate((element: HTMLSelectElement) => {
          const field = element.getBoundingClientRect()
          return [...element.options].filter((item) => {
            const box = item.getBoundingClientRect()
            return box.top >= field.top && box.bottom <= field.bottom
          }).length
        }),
        "a select that lists its options in the field shows several at once",
      ).toBeGreaterThanOrEqual(4)
    }
    const hover = async (name: string) => {
      const box = await option(name).boundingBox()
      const field = await select.boundingBox()
      if (!box || !field) return null
      const inField =
        box.y >= field.y && box.y + box.height <= field.y + field.height
      if (!open && !inField) return null
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      return computed(option(name), "background-color")
    }
    const hovered = await hover("Finland")
    if (hovered !== null) {
      expect(hovered).not.toBe(transparent)
      expect(await hover("Iceland")).toBe(transparent)
    }
    if (
      await supports(
        page,
        "::checkmark",
        () =>
          CSS.supports("appearance", "base-select") &&
          CSS.supports("selector(::checkmark)"),
      )
    ) {
      expect(
        parseFloat(
          await computed(option("Denmark"), "inline-size", "::checkmark"),
        ),
      ).toBeGreaterThan(0)
      expect(
        await computed(option("Finland"), "visibility", "::checkmark"),
      ).toBe("hidden")
    } else if (
      !(await page.evaluate(() => CSS.supports("appearance", "base-select")))
    ) {
      expect(
        parseFloat(await computed(option("Denmark"), "inline-size", "::after")),
      ).toBeGreaterThan(0)
      expect(await computed(option("Finland"), "visibility", "::after")).toBe(
        "hidden",
      )
    }
    if (open) {
      await option("Finland").click()
      await expect.poll(values).toEqual(["dk", "fi", "no"])
      await page.keyboard.press("Escape")
      await expect.poll(isOpen).toBe(false)
    }
    await select.evaluate((element: HTMLSelectElement) => {
      element.disabled = true
    })
    expect(await computed(option("Iceland"), "opacity")).toBe("1")
    expect(
      Number(await computed(root.locator(".ui-field"), "opacity")),
    ).toBeLessThan(1)
  },
)

interaction(
  "avatar",
  "Sizes",
  "a small avatar on a span keeps its own font size",
  async ({ root }) => {
    const sizes = await root
      .locator(".ui-avatar.ui-small")
      .first()
      .evaluate((avatar) => {
        const span = document.createElement("span")
        span.className = avatar.className
        span.textContent = avatar.textContent
        avatar.after(span)
        const sizes = [avatar, span].map(
          (element) => getComputedStyle(element).fontSize,
        )
        span.remove()
        return sizes
      })
    expect(sizes[1]).toBe(sizes[0])
  },
  ["html"],
)

interaction(
  "avatar",
  "Grouped",
  "a badge on a filled avatar has a ring in the page background color",
  async ({ root }) => {
    const badge = root.locator(".ui-badge")
    const ring = await computed(
      badge.locator(".ui-indicator"),
      "border-top-color",
    )

    expect(ring).not.toBe(
      await computed(badge.locator(".ui-avatar"), "background-color"),
    )
    expect(ring).toBe(await resolveColor(badge, "var(--ui-surface)"))
  },
)

interaction(
  "list",
  "EndSwitch",
  "a size class on a switch in a list row wins over the list size",
  async ({ root }) => {
    const label = root.locator("label.ui-switch").first()
    const width = () =>
      label
        .locator("input")
        .evaluate((input) => input.getBoundingClientRect().width)
    const small = await width()
    await label.evaluate((element) => element.classList.add("ui-large"))
    expect(await width()).toBeGreaterThan(small)
  },
  ["html"],
)

interaction(
  "list",
  "Bordered",
  "a hidden first item leaves no divider above the first visible one",
  async ({ root }) => {
    const items = root.locator(".ui-list > li")
    const divider = (index: number) =>
      items.nth(index).evaluate((item) => ({
        before: getComputedStyle(item, "::before").content,
        gap: getComputedStyle(item).marginBlockStart,
      }))
    const shown = await divider(1)

    expect(shown.before).not.toBe("none")
    await items.first().evaluate((item) => item.setAttribute("hidden", ""))
    expect(await divider(1)).toEqual({ before: "none", gap: "0px" })
    expect(await divider(2)).toEqual(shown)
  },
  ["html"],
)

interaction(
  "switch",
  "FieldGroupBinding",
  "switch group binds the checked values",
  async ({ root }) => {
    const email = root.getByRole("switch", { name: "Email" })
    const push = root.getByRole("switch", { name: "Push" })
    const selection = root.getByText(/Selected:/)

    await expect(email).toBeChecked()
    await expect(selection).toHaveText("Selected: email")
    await root.getByText("Push", { exact: true }).click()
    await expect(push).toBeChecked()
    await expect(selection).toHaveText("Selected: email, push")
    await root.getByText("Email", { exact: true }).click()
    await expect(email).not.toBeChecked()
    await expect(selection).toHaveText("Selected: push")
    await root.getByText("Email", { exact: true }).click()
    await expect(email).toBeChecked()
    await expect(selection).toHaveText("Selected: email, push")

    await root.getByRole("button", { name: "Reset" }).click()
    await expect(email).toBeChecked()
    await expect(push).not.toBeChecked()
    await expect(selection).toHaveText("Selected: email")
  },
)

interaction(
  "tabs",
  "Basics",
  "tabs switch panels with click and arrow keys",
  async ({ page, root }) => {
    const tabs = root.locator(".ui-tabs > .ui-label")
    const panels = root.locator(".ui-tabs > .ui-panel")

    await expect(panels.nth(0)).toBeVisible()
    await expect(panels.nth(1)).toBeHidden()

    await tabs.nth(1).click()
    await expect(root.getByRole("radio", { name: "Settings" })).toBeChecked()
    await expect(panels.nth(1)).toBeVisible()
    await expect(panels.nth(0)).toBeHidden()

    await page.keyboard.press("ArrowRight")
    await expect(panels.nth(2)).toBeVisible()
    await expect(panels.nth(1)).toBeHidden()

    await page.keyboard.press("ArrowLeft")
    await expect(root.getByRole("radio", { name: "Settings" })).toBeChecked()
    await expect(panels.nth(1)).toBeVisible()
    await expect(panels.nth(2)).toBeHidden()
  },
)

interaction(
  "tabs",
  "WithoutPanels",
  "tabs without panels size to their labels in a row and keep each radio under its label",
  async ({ page, root }) => {
    await needs(page, "sibling-index()", () =>
      CSS.supports("order", "sibling-index()"),
    )
    const group = root.getByRole("radiogroup", { name: "Show in the feed" })
    await expect(group).toBeVisible()
    expect((await group.boundingBox())!.width).toBeGreaterThan(0)

    for (const name of ["All", "Posts", "Events"]) {
      const radio = group.getByRole("radio", { name })
      const label = group.locator(".ui-label", { hasText: name })
      await expect(label).toBeVisible()
      const [radioBox, labelBox] = [
        (await radio.boundingBox())!,
        (await label.boundingBox())!,
      ]
      const center = radioBox.x + radioBox.width / 2
      expect(center, name).toBeGreaterThan(labelBox.x)
      expect(center, name).toBeLessThan(labelBox.x + labelBox.width)
    }
  },
)

interaction(
  "tabs",
  "WithoutPanels",
  "tabs without panels have nothing to scroll vertically when a tab is picked",
  async ({ root }) => {
    const group = root.getByRole("radiogroup", { name: "Show in the feed" })

    for (const variant of ["", "ui-filled", "ui-line", "ui-outlined"]) {
      await group.evaluate((element, name) => {
        element.setAttribute("class", `ui-tabs ${name}`.trim())
      }, variant)
      for (const name of ["Events", "All"]) {
        await group.locator(".ui-label", { hasText: name }).click()
        await expect(group.getByRole("radio", { name })).toBeChecked()
        expect(
          await group.evaluate((element) => {
            const picked = element.scrollTop
            element.scrollTop = 100
            const furthest = element.scrollTop
            element.scrollTop = 0
            return { furthest, picked }
          }),
          `${variant || "tonal"} ${name}`,
        ).toEqual({ furthest: 0, picked: 0 })
      }
    }
  },
)

interaction(
  "tabs",
  "Basics",
  "tabs wrap between the last and the first tab with the arrow keys",
  async ({ page, root }) => {
    failsIn(
      page.context().browser()!.browserType().name(),
      "WEBKIT_RADIO_NO_WRAP",
    )
    const tabs = root.locator(".ui-tabs > .ui-label")
    const panels = root.locator(".ui-tabs > .ui-panel")

    await tabs.last().click()
    await expect(
      root.getByRole("radio", { name: "Notifications" }),
    ).toBeChecked()
    await page.keyboard.press("ArrowRight")
    await expect(root.getByRole("radio", { name: "Profile" })).toBeChecked()
    await expect(panels.nth(0)).toBeVisible()
    await page.keyboard.press("ArrowLeft")
    await expect(
      root.getByRole("radio", { name: "Notifications" }),
    ).toBeChecked()
    await expect(panels.nth(2)).toBeVisible()
  },
)

interaction(
  "tabs",
  "Basics",
  "tabs in right-to-left text move to the next tab with Left Arrow",
  async ({ page, root }) => {
    failsIn(
      page.context().browser()!.browserType().name(),
      "WEBKIT_RADIO_RTL_ARROWS",
    )
    const tabs = root.locator(".ui-tabs > .ui-label")
    const panels = root.locator(".ui-tabs > .ui-panel")
    await root
      .locator(".ui-tabs")
      .evaluate((element) => element.setAttribute("dir", "rtl"))

    await tabs.first().click()
    await expect(root.getByRole("radio", { name: "Profile" })).toBeChecked()
    await page.keyboard.press("ArrowLeft")
    await expect(root.getByRole("radio", { name: "Settings" })).toBeChecked()
    await expect(panels.nth(1)).toBeVisible()
    await page.keyboard.press("ArrowRight")
    await expect(root.getByRole("radio", { name: "Profile" })).toBeChecked()
    await expect(panels.nth(0)).toBeVisible()
  },
)

interaction(
  "tabs",
  "Overflow",
  "overflow tabs scroll the focused tab into view",
  async ({ page, root }) => {
    await needs(page, "sibling-index()", () =>
      CSS.supports("order", "sibling-index()"),
    )
    failsIn(
      page.context().browser()!.browserType().name(),
      "WEBKIT_ARROW_FOCUS_SCROLL",
    )
    const tabs = root.locator(".ui-tabs")
    const inputs = tabs.locator(":scope > .ui-input")
    const labels = tabs.locator(":scope > .ui-label")
    const count = await labels.count()

    await tabs.evaluate((element) => (element.style.inlineSize = "16rem"))
    expect(
      await tabs.evaluate(
        (element) => element.scrollWidth > element.clientWidth,
      ),
    ).toBe(true)

    await labels.first().click()
    for (let index = 1; index < count; index++) {
      await page.keyboard.press("ArrowRight")
    }
    await expect(inputs.last()).toBeFocused()
    await expect
      .poll(() =>
        tabs.evaluate((element) => {
          const box = element.getBoundingClientRect()
          const last = [...element.querySelectorAll(":scope > .ui-label")]
            .at(-1)!
            .getBoundingClientRect()
          return last.left >= box.left - 1 && last.right <= box.right + 1
        }),
      )
      .toBe(true)
  },
)

interaction(
  "tabs",
  "Binding",
  "bound tabs report the selected tab and reset",
  async ({ root }) => {
    const profile = root.getByRole("radio", { name: "Profile" })
    const settings = root.getByRole("radio", { name: "Settings" })
    const selection = root.getByText(/Selected:/)

    await expect(settings).toBeChecked()
    await expect(selection).toHaveText("Selected: settings")
    await root.getByText("Profile", { exact: true }).click()
    await expect(profile).toBeChecked()
    await expect(settings).not.toBeChecked()
    await expect(selection).toHaveText("Selected: profile")

    await root.getByRole("button", { name: "Reset" }).click()
    await expect(settings).toBeChecked()
    await expect(profile).not.toBeChecked()
    await expect(selection).toHaveText("Selected: settings")
  },
)

interaction(
  "field",
  "Validation",
  "a required text field only looks invalid once the user leaves it empty",
  async ({ page, root }) => {
    const textField = root.locator(".ui-field").filter({ hasText: "Full name" })
    const input = textField.getByRole("textbox")
    const field = textField.locator(".ui-field-container")
    const border = () => computed(field, "border-block-end-color")
    const invalid = await resolveColor(field, "var(--ui-invalid)")
    const initial = await border()

    await expect(input).toHaveAttribute("required")
    expect(initial).not.toBe(invalid)
    await input.focus()
    await page.keyboard.type("a")
    await page.keyboard.press("Backspace")
    await page.keyboard.press("Tab")
    await expect.poll(border).toBe(invalid)

    await input.focus()
    await page.keyboard.type("Scott")
    await page.keyboard.press("Tab")
    await expect.poll(border).toBe(initial)
  },
)

interaction(
  "toggle",
  "Interactive",
  "toggle group selects one option at a time",
  async ({ page, root }) => {
    const options = root.getByRole("radio")

    await expect(options.nth(0)).toBeChecked()
    await root.getByText("Cycling").click()
    await expect(options.nth(1)).toBeChecked()
    await expect(options.nth(0)).not.toBeChecked()

    await page.keyboard.press("ArrowRight")
    await expect(options.nth(2)).toBeChecked()
    await expect(options.nth(1)).not.toBeChecked()
  },
)

interaction(
  "toggle",
  "Interactive",
  "toggle groups in right-to-left text move to the next button with Left Arrow",
  async ({ page, root }) => {
    failsIn(
      page.context().browser()!.browserType().name(),
      "WEBKIT_RADIO_RTL_ARROWS",
    )
    const options = root.getByRole("radio")
    await root
      .locator(".ui-toggle-group")
      .evaluate((element) => element.setAttribute("dir", "rtl"))

    await root.getByText("Walking").click()
    await expect(options.nth(0)).toBeChecked()
    await page.keyboard.press("ArrowLeft")
    await expect(options.nth(1)).toBeChecked()
    await page.keyboard.press("ArrowRight")
    await expect(options.nth(0)).toBeChecked()
  },
)

interaction(
  "toggle",
  "MultiSelect",
  "toggle group presses several options",
  async ({ root }) => {
    const options = root.getByRole("checkbox")

    await root.getByText("B").click()
    await root.getByText("I").click()
    await expect(options.nth(0)).toBeChecked()
    await expect(options.nth(1)).toBeChecked()
    await expect(options.nth(2)).not.toBeChecked()

    await root.getByText("B").click()
    await expect(options.nth(0)).not.toBeChecked()
  },
)

interaction(
  "toggle",
  "MultiSelect",
  "in a browser with focusgroup, a multi-select group is one tab stop, and the arrow keys, Home and End move between its buttons without checking them",
  async ({ page, root }) => {
    await needs(page, "focusgroup", () => "focusGroup" in HTMLElement.prototype)
    const group = root.getByRole("group", { name: "Text style" })
    const option = (name: string) => group.getByRole("checkbox", { name })

    await option("Bold").focus()
    await page.keyboard.press("ArrowRight")
    await expect(option("Italic")).toBeFocused()
    await expect(option("Italic")).not.toBeChecked()
    await page.keyboard.press("End")
    await expect(option("Underline")).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await expect(option("Underline")).toBeFocused()
    await page.keyboard.press("Home")
    await expect(option("Bold")).toBeFocused()
    await page.keyboard.press("Space")
    await expect(option("Bold")).toBeChecked()
    await page.keyboard.press("Tab")
    await expect
      .poll(() => group.evaluate((el) => el.contains(document.activeElement)))
      .toBe(false)
    await page.keyboard.press("Shift+Tab")
    await expect(option("Bold")).toBeFocused()
  },
)

const radiusDurations = async (locator: Locator) => [
  ...new Set(
    await locator.evaluate((element) =>
      element
        .getAnimations()
        .filter((animation) =>
          (animation as CSSTransition).transitionProperty.endsWith("radius"),
        )
        .map((animation) => animation.effect?.getTiming().duration),
    ),
  ),
]

interaction(
  "toggle",
  "Interactive",
  "a gap set on the group separates its buttons, widens them and rounds the selected one",
  async ({ page, root }) => {
    const group = root.locator(".ui-toggle-group")
    const buttons = group.locator(":scope > .ui-toggle-button")

    await group.evaluate((element) => {
      element.style.setProperty("--ui-button-radius", "1e5px")
      element.style.setProperty("--ui-duration-shape", "0.35s")
      element.style.setProperty("--ui-toggle-group-button-inline-size", "150px")
      element.style.setProperty("--ui-toggle-group-gap", "2px")
      element.style.setProperty("--ui-toggle-group-inner-active-radius", "4px")
      element.style.setProperty("--ui-toggle-group-inner-radius", "8px")
      element.style.setProperty(
        "--ui-toggle-group-inner-selected-radius",
        "1e5px",
      )
    })
    const measure = async () => {
      await settle(group)
      return buttons.evaluateAll((elements) =>
        elements.map((element) => {
          const box = element.getBoundingClientRect()
          const style = getComputedStyle(element)
          return {
            border: style.borderInlineStartWidth,
            end: box.right,
            endRadius: parseFloat(style.borderStartEndRadius),
            height: box.height,
            start: box.left,
            startRadius: parseFloat(style.borderStartStartRadius),
            width: box.width,
          }
        }),
      )
    }
    const style = await group.evaluate((element) => {
      const { backgroundColor, columnRuleWidth, outlineWidth } =
        getComputedStyle(element)
      return { backgroundColor, columnRuleWidth, outlineWidth }
    })
    expect(style.backgroundColor).toMatch(/\/ 0\)$/)
    expect(style.columnRuleWidth).toBe("0px")
    expect(style.outlineWidth).toBe("0px")

    const [walking, cycling, commuting] = await measure()
    expect(cycling.start - walking.end).toBeCloseTo(2)
    for (const { width } of [walking, cycling, commuting]) {
      expect(width).toBeGreaterThanOrEqual(150)
    }
    expect(cycling.border).not.toBe("0px")
    expect(walking.startRadius).toBeCloseTo(walking.height / 2)
    expect(walking.endRadius).toBeCloseTo(walking.height / 2)
    expect(cycling.startRadius).toBe(8)
    expect(cycling.endRadius).toBe(8)
    expect(commuting.startRadius).toBe(8)
    expect(commuting.endRadius).toBeCloseTo(commuting.height / 2)

    await root.getByText("Cycling").click()
    expect(await radiusDurations(buttons.nth(1))).toEqual([350])
    const [walked, cycled] = await measure()
    expect(walked.endRadius).toBe(8)
    expect(cycled.startRadius).toBeCloseTo(cycled.height / 2)
    expect(cycled.endRadius).toBeCloseTo(cycled.height / 2)

    for (const index of [1, 2]) {
      await buttons.nth(index).hover()
      await page.mouse.down()
      const pressed = (await measure())[index]
      await page.mouse.up()
      expect(pressed.startRadius).toBe(4)
    }
  },
  ["html"],
)

interaction(
  "toggle",
  "Vertical",
  "a vertical toggle group stays joined when a gap is set",
  async ({ root }) => {
    const group = root.locator(".ui-toggle-group")

    await group.evaluate((element) =>
      element.style.setProperty("--ui-toggle-group-gap", "2px"),
    )
    const { outlineWidth, rowGap } = await group.evaluate((element) => {
      const { outlineWidth, rowGap } = getComputedStyle(element)
      return { outlineWidth, rowGap }
    })
    expect(outlineWidth).not.toBe("0px")
    expect(parseFloat(rowGap)).toBeLessThan(2)
  },
  ["html"],
)

interaction(
  "toggle",
  "Interactive",
  "a toggle switched to instant changes its colors at once and takes the selected border color",
  async ({ root }) => {
    const group = root.locator(".ui-toggle-group")
    const buttons = group.locator(":scope > .ui-toggle-button")
    const colorTransitions = (index: number) =>
      buttons.nth(index).evaluate((element) =>
        element
          .getAnimations()
          .map((animation) => (animation as CSSTransition).transitionProperty)
          .filter((property) => property.endsWith("color")),
      )
    const colorDurations = (index: number) =>
      buttons.nth(index).evaluate((element) => {
        const style = getComputedStyle(element)
        const durations = style.transitionDuration.split(", ")
        return style.transitionProperty
          .split(", ")
          .flatMap((property, i) =>
            property.endsWith("color") ? [durations[i % durations.length]] : [],
          )
      })

    await group.evaluate((element) => {
      element.style.setProperty("--ui-toggle-group-gap", "2px")
      element.style.setProperty(
        "--ui-toggle-button-selected-border-color",
        "transparent",
      )
    })
    await root.getByText("Commuting").click()
    const durations = await colorDurations(2)
    expect(durations).toHaveLength(3)
    expect(durations).not.toContain("0s")
    await settle(group)

    await group.evaluate((element) =>
      element.style.setProperty("--ui-toggle-button-checked", "instant"),
    )
    await root.getByText("Cycling").click()
    expect(await colorDurations(1)).toEqual(["0s", "0s", "0s"])
    expect(await colorTransitions(1)).toEqual([])
    expect(await colorTransitions(2)).toEqual([])
    expect(
      await buttons
        .nth(1)
        .evaluate(
          (element) => getComputedStyle(element).borderInlineStartColor,
        ),
    ).toBe("rgba(0, 0, 0, 0)")
  },
  ["html"],
)

interaction(
  "toggle",
  "Binding",
  "toggle groups bind their values and reset",
  async ({ root }) => {
    const text = root.locator(".toggle-binding-text")

    await expect(text).toHaveText("View: week. Format: bold.")
    await root.getByText("Month", { exact: true }).click()
    await expect(text).toHaveText("View: month. Format: bold.")
    await root.getByText("Italic", { exact: true }).click()
    await expect(text).toHaveText("View: month. Format: bold, italic.")
    await root.getByText("Bold", { exact: true }).click()
    await expect(text).toHaveText("View: month. Format: italic.")

    await root.getByRole("button", { name: "Reset" }).click()
    await expect(text).toHaveText("View: week. Format: bold.")
    await expect(root.getByRole("radio", { name: "Week" })).toBeChecked()
    await expect(root.getByRole("checkbox", { name: "Bold" })).toBeChecked()
    await expect(
      root.getByRole("checkbox", { name: "Italic" }),
    ).not.toBeChecked()
  },
)

interaction(
  "tooltip",
  "Basics",
  "tooltip shows on hover",
  async ({ page, root }) => {
    const trigger = root.getByRole("button", { name: "Save" })
    const tooltip = root.getByText("Save your changes")

    await expect(tooltip).toBeHidden()
    await trigger.hover()
    await expect(tooltip).toBeVisible()
    await page.mouse.move(0, 0)
    await expect(tooltip).toBeHidden()
  },
)

interaction(
  "tooltip",
  "IconButton",
  "a button keeps its resting colors while its tooltip is open",
  async ({ root }) => {
    const trigger = root.getByRole("button", { name: "Save to wishlist" })
    const tooltip = root.locator(".ui-floating")
    const resting = await computed(trigger, "background-color")

    await tooltip.evaluate((element: HTMLElement) => element.showPopover())
    await expect(tooltip).toBeVisible()
    await trigger.evaluate((element) =>
      Promise.all(element.getAnimations().map(({ finished }) => finished)),
    )
    expect(await computed(trigger, "background-color")).toBe(resting)
  },
)

interaction(
  "tooltip",
  "Toggletip",
  "toggletip toggles on click without hover",
  async ({ root }) => {
    const trigger = root.getByRole("button", { name: "About Bassbook Gold" })
    const tooltip = root.getByText(
      "Bassbook Gold renews on the first day of each month.",
    )

    await expect(tooltip).toBeHidden()
    await trigger.dispatchEvent("click")
    await expect(tooltip).toBeVisible()
    await trigger.dispatchEvent("click")
    await expect(tooltip).toBeHidden()
  },
)

interaction(
  "badge",
  "Indicator",
  "the badge label is only for screen readers",
  async ({ root }) => {
    const label = root.locator(".ui-sr-only").first()

    await expect(label).toHaveText("More than 99 unread messages")
    const box = await label.boundingBox()
    expect(box?.width).toBeLessThanOrEqual(1)
    expect(box?.height).toBeLessThanOrEqual(1)
  },
)

interaction(
  "combobox",
  "Basics",
  "combobox filters as you type, moves with the arrow keys and picks with Enter",
  async ({ root }) => {
    const input = root.locator("input")
    const listbox = root.getByRole("listbox", { name: "Suggestions" })
    const option = (name: string) => listbox.getByRole("option", { name })

    await expect(listbox).toBeHidden()
    await expect(input).not.toHaveAttribute("role")
    await input.click()
    await expect(input).toHaveAttribute("role", "combobox")
    await expect(input).toHaveAttribute("aria-autocomplete", "list")
    await expect(input).toHaveAttribute(
      "aria-controls",
      "combobox-basics-1-listbox",
    )
    await expect(input).toHaveAttribute("aria-expanded", "true")
    await expect(listbox.getByRole("option")).toHaveCount(3)

    await input.pressSequentially("AD")
    await expect(listbox.getByRole("option")).toHaveCount(2)
    await expect(option("Mohini Hertz")).toBeHidden()

    await input.press("ArrowDown")
    await expect(option("Adam Groove")).toHaveAttribute("aria-selected", "true")
    await expect(input).toHaveAttribute(
      "aria-activedescendant",
      "combobox-basics-1-option-0",
    )
    await input.press("ArrowDown")
    await expect(option("Kinga Headstock")).toHaveAttribute(
      "aria-selected",
      "true",
    )
    await expect(option("Adam Groove")).toHaveAttribute(
      "aria-selected",
      "false",
    )
    await input.press("ArrowDown")
    await expect(option("Adam Groove")).toHaveAttribute("aria-selected", "true")
    await input.press("ArrowUp")
    await expect(option("Kinga Headstock")).toHaveAttribute(
      "aria-selected",
      "true",
    )

    await input.press("Enter")
    await expect(input).toHaveValue("Kinga Headstock")
    await expect(listbox).toBeHidden()
    await expect(input).toHaveAttribute("aria-expanded", "false")
    await expect(input).not.toHaveAttribute("aria-activedescendant")
    await expect(input).toBeFocused()
  },
)

interaction(
  "combobox",
  "Basics",
  "combobox closes with Esc and Tab, and opens with Down Arrow",
  async ({ page, root }) => {
    const input = root.locator("input")
    const listbox = root.getByRole("listbox", { name: "Suggestions" })

    await input.focus()
    await input.pressSequentially("m")
    await expect(listbox).toBeVisible()
    await expect(listbox.getByRole("option")).toHaveCount(2)
    await input.press("Escape")
    await expect(listbox).toBeHidden()
    await expect(input).toHaveValue("m")
    await expect(input).toHaveAttribute("aria-expanded", "false")

    await input.press("ArrowDown")
    await expect(listbox).toBeVisible()
    await expect(
      listbox.getByRole("option", { name: "Adam Groove" }),
    ).toHaveAttribute("aria-selected", "true")
    await page.keyboard.press("Tab")
    await expect(listbox).toBeHidden()
    await expect(input).toHaveValue("m")
  },
)

interaction(
  "combobox",
  "Basics",
  "combobox picks the option you click and keeps focus in the input",
  async ({ root }) => {
    const input = root.locator("input")
    const listbox = root.getByRole("listbox", { name: "Suggestions" })

    await input.click()
    await expect(listbox).toBeVisible()
    await settle(listbox)
    const field = (await root.locator(".ui-field-container").boundingBox())!
    await expect
      .poll(async () => {
        const list = (await listbox.boundingBox())!
        return [
          Math.abs(list.x - field.x) <= 1,
          Math.abs(list.width - field.width) <= 1,
          list.y >= field.y + field.height,
        ]
      })
      .toEqual([true, true, true])

    await listbox.getByRole("option", { name: "Mohini Hertz" }).click()
    await expect(input).toHaveValue("Mohini Hertz")
    await expect(listbox).toBeHidden()
    await expect(input).toBeFocused()
  },
)

interaction(
  "combobox",
  "Values",
  "combobox writes an option's value and fires input and change",
  async ({ root }) => {
    const input = root.locator("input")
    const listbox = root.getByRole("listbox", { name: "Suggestions" })

    await input.evaluate((element) => {
      const seen: string[] = []
      for (const type of ["input", "change"]) {
        element.addEventListener(type, (event) => {
          if (!event.isTrusted) seen.push(type)
          element.dataset.seen = seen.join(" ")
        })
      }
    })
    await input.click()
    await input.pressSequentially("kinga")
    await expect(listbox.getByRole("option")).toHaveCount(1)
    await input.press("ArrowDown")
    await input.press("Enter")
    await expect(input).toHaveValue("kinga@bassmail.example")
    await expect(input).toHaveAttribute("data-seen", "input change")
  },
)

interaction(
  "combobox",
  "Values",
  "combobox keeps the highlight on its value when the options are rewritten, and drops it when the value is gone",
  async ({ root }) => {
    const input = root.locator("input")
    const listbox = root.getByRole("listbox", { name: "Suggestions" })
    const highlighted = listbox.locator('[aria-selected="true"]')
    const rewrite = (items: [string, string][]) =>
      listbox.evaluate((element, items) => {
        const options = element.querySelectorAll<HTMLElement>('[role="option"]')
        items.forEach(([label, value], index) => {
          options[index]!.textContent = label
          options[index]!.dataset.value = value
        })
      }, items)

    await input.click()
    await input.press("ArrowDown")
    await input.press("ArrowDown")
    await expect(highlighted).toHaveText(["Kinga Headstock"])

    await rewrite([
      ["Mohini Hertz", "mohini@bassmail.example"],
      ["Adam Groove", "adam@bassmail.example"],
      ["Kinga Headstock", "kinga@bassmail.example"],
    ])
    await expect(highlighted).toHaveText(["Kinga Headstock"])
    await expect(input).toHaveAttribute(
      "aria-activedescendant",
      "combobox-values-1-option-2",
    )

    await rewrite([
      ["Mohini Hertz", "mohini@bassmail.example"],
      ["Adam Groove", "adam@bassmail.example"],
      ["Kinga Headstock", "kinga@stringmail.example"],
    ])
    await expect(highlighted).toHaveCount(0)
    await expect(input).not.toHaveAttribute("aria-activedescendant")
    await expect(listbox).toBeVisible()
  },
)

interaction(
  "control-group",
  "Toolbar",
  "in a browser with focusgroup, a toolbar is one tab stop, and the arrow keys, Home and End move between its controls, skipping disabled ones",
  async ({ page, root }) => {
    await needs(page, "focusgroup", () => "focusGroup" in HTMLElement.prototype)
    const toolbar = root.getByRole("toolbar", { name: "Clipboard" })
    const button = (name: string) => toolbar.getByRole("button", { name })

    await button("Cut").focus()
    await page.keyboard.press("ArrowRight")
    await expect(button("Copy")).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await expect(button("Copy")).toBeFocused()
    await page.keyboard.press("Home")
    await expect(button("Cut")).toBeFocused()
    await page.keyboard.press("End")
    await expect(button("Copy")).toBeFocused()
    await page.keyboard.press("Tab")
    await expect
      .poll(() => toolbar.evaluate((el) => el.contains(document.activeElement)))
      .toBe(false)
    await page.keyboard.press("Shift+Tab")
    await expect(button("Copy")).toBeFocused()
  },
)

interaction(
  "control-group",
  "SplitButton",
  "split button opens its menu",
  async ({ root }) => {
    const menu = root.locator("menu.ui-menu")
    const trigger = root.getByRole("button", { name: "More save options" })

    await root.evaluate((element) => (element.style.justifyItems = "center"))
    await expect(menu).toBeHidden()
    await trigger.click()
    await expect(menu).toBeVisible()
    await settle(menu)
    const [menuBox, triggerBox] = await Promise.all([
      menu.boundingBox(),
      trigger.boundingBox(),
    ])
    expect(
      Math.round(menuBox!.x + menuBox!.width),
      "the menu ends at its trigger's end edge, without a position-try fallback",
    ).toBe(Math.round(triggerBox!.x + triggerBox!.width))
    expect(menuBox!.y).toBeGreaterThan(triggerBox!.y + triggerBox!.height)
    await menu.getByRole("button", { name: "Save as draft" }).click()
    await expect(menu).toBeHidden()
  },
)

interaction(
  "control-group",
  "Variants",
  "a hidden button leaves the group and the next one becomes its first",
  async ({ root }) => {
    const buttons = root.locator(".ui-control-group.ui-tonal > .ui-button")
    const styleOf = (button: Locator) =>
      button.evaluate((element) => {
        const style = getComputedStyle(element)
        return {
          endColor: style.borderInlineEndColor,
          endRadius: style.borderEndEndRadius,
          startColor: style.borderInlineStartColor,
          startRadius: style.borderStartStartRadius,
        }
      })

    await buttons
      .first()
      .evaluate((element) => element.setAttribute("hidden", ""))
    await expect(buttons.first()).toBeHidden()
    await settle(root)
    const [first, last] = await Promise.all([
      styleOf(buttons.nth(1)),
      styleOf(buttons.last()),
    ])
    expect(parseFloat(last.endRadius)).toBeGreaterThan(0)
    expect(first.startRadius).toBe(last.endRadius)
    expect(first.startColor).toBe(first.endColor)
  },
  ["html"],
)

for (const name of ["Fields", "Variants", "Vertical"]) {
  interaction(
    "control-group",
    name,
    `${name}: siblings that don't render leave the controls as they were`,
    async ({ root }) => {
      const groups = root.locator(".ui-control-group")
      const read = () =>
        groups.evaluateAll((elements) =>
          elements.map((group) =>
            [...group.children].map((control) => {
              const box = control.getBoundingClientRect()
              const style = getComputedStyle(control)
              return {
                box: [box.x, box.y, box.width, box.height],
                style: [
                  style.borderBlockStartColor,
                  style.borderInlineStartColor,
                  style.borderRadius,
                ],
              }
            }),
          ),
        )
      const before = await read()
      await groups.evaluateAll((elements) => {
        for (const group of elements) {
          for (const control of [...group.children].slice(1)) {
            const hidden = document.createElement("span")
            hidden.hidden = true
            const popover = document.createElement("div")
            popover.popover = "auto"
            control.before(hidden, popover)
          }
        }
      })
      const after = await read()
      expect(
        after.map((group) =>
          group.filter(({ box }) => box.some((value) => value !== 0)),
        ),
      ).toEqual(before)
    },
    ["html"],
  )
}

interaction(
  "control-group",
  "Fields",
  "a button that wraps after a field starts its row without a line",
  async ({ page, root }) => {
    await needs(
      page,
      "gap decorations and if()",
      () =>
        CSS.supports("row-rule", "none") &&
        CSS.supports("inline-size", "if(else: 0px)"),
    )
    const group = root.locator(".ui-control-group").first()
    const field = group.locator(":scope > .ui-field")
    const button = group.locator(":scope > .ui-button")

    await group.evaluate((element) => (element.style.maxInlineSize = "8rem"))
    const [fieldBox, buttonBox] = await Promise.all([
      field.boundingBox(),
      button.boundingBox(),
    ])
    expect(buttonBox!.y).toBeGreaterThan(fieldBox!.y + fieldBox!.height)
    const [start, top] = await button.evaluate((element) => {
      const style = getComputedStyle(element)
      return [style.borderInlineStartColor, style.borderBlockStartColor]
    })
    expect(start).toBe(top)
  },
  ["html"],
)

interaction(
  "control-group",
  "Fields",
  "a button beside a field takes the field's corners",
  async ({ root }) => {
    const group = root.locator(".ui-control-group").first()

    await group.evaluate((element) => {
      element.style.setProperty("--ui-button-radius", "1e5px")
      element.style.setProperty("--ui-field-radius", "4px")
    })
    await settle(group)
    const [fieldCorner, buttonCorner] = await Promise.all([
      group
        .locator(":scope > .ui-field > .ui-field-container")
        .evaluate(
          (element) => getComputedStyle(element).borderStartStartRadius,
        ),
      group
        .locator(":scope > .ui-button")
        .evaluate((element) => getComputedStyle(element).borderStartEndRadius),
    ])
    expect(fieldCorner).toBe("4px")
    expect(buttonCorner).toBe(fieldCorner)
  },
  ["html"],
)

interaction(
  "control-group",
  "Variants",
  "a gap set on the group separates its buttons with wider buttons and rounder inner corners",
  async ({ page, root }) => {
    const group = root.locator(".ui-control-group.ui-outlined")

    await group.evaluate((element) => {
      element.style.setProperty("--ui-button-radius", "1e5px")
      element.style.setProperty("--ui-duration-shape", "0.35s")
      element.style.setProperty(
        "--ui-control-group-button-inline-size",
        "150px",
      )
      element.style.setProperty("--ui-control-group-gap", "2px")
      element.style.setProperty("--ui-control-group-inner-active-radius", "4px")
      element.style.setProperty("--ui-control-group-inner-radius", "8px")
    })
    await settle(group)
    const [rule, buttons] = await Promise.all([
      group.evaluate((element) => getComputedStyle(element).columnRuleWidth),
      group.locator(":scope > .ui-button").evaluateAll((elements) =>
        elements.map((element) => {
          const box = element.getBoundingClientRect()
          const style = getComputedStyle(element)
          return {
            end: box.right,
            endColor: style.borderInlineEndColor,
            endRadius: style.borderStartEndRadius,
            height: box.height,
            start: box.left,
            startColor: style.borderInlineStartColor,
            startRadius: style.borderStartStartRadius,
            width: box.width,
          }
        }),
      ),
    ])
    expect(rule).toBe("0px")
    const [first, second] = buttons
    expect(second.start - first.end).toBeCloseTo(2)
    expect(parseFloat(first.startRadius)).toBeCloseTo(first.height / 2)
    expect(first.endRadius).toBe("8px")
    expect(second.startRadius).toBe("8px")
    expect(second.startColor).toBe(second.endColor)
    for (const { width } of buttons) {
      expect(width).toBeGreaterThanOrEqual(150)
    }

    const pressed = group.locator(":scope > .ui-button").nth(1)
    await pressed.hover()
    await page.mouse.down()
    expect(await radiusDurations(pressed)).toEqual([350])
    await settle(pressed)
    const radius = await pressed.evaluate(
      (element) => getComputedStyle(element).borderStartStartRadius,
    )
    await page.mouse.up()
    expect(radius).toBe("4px")
  },
  ["html"],
)

interaction(
  "control-group",
  "Fields",
  "a group with a field stays joined when a gap is set",
  async ({ root }) => {
    const group = root.locator(".ui-control-group").first()

    await group.evaluate((element) => {
      element.style.setProperty("--ui-control-group-gap", "2px")
      element.style.setProperty("--ui-control-group-inner-radius", "8px")
    })
    await settle(group)
    const [field, button] = await Promise.all([
      group
        .locator(":scope > .ui-field")
        .evaluate((element) => element.getBoundingClientRect().right),
      group.locator(":scope > .ui-button").evaluate((element) => ({
        radius: getComputedStyle(element).borderStartStartRadius,
        start: element.getBoundingClientRect().left,
      })),
    ])
    expect(button.start).toBeLessThanOrEqual(field)
    expect(button.radius).toBe("0px")
  },
  ["html"],
)

interaction(
  "control-group",
  "Vertical",
  "a vertical control group stays joined when a gap is set",
  async ({ root }) => {
    const group = root.locator(".ui-control-group.ui-vertical").first()

    await group.evaluate((element) => {
      element.style.setProperty("--ui-control-group-gap", "2px")
      element.style.setProperty("--ui-control-group-inner-radius", "8px")
    })
    await settle(group)
    const [first, second] = await group
      .locator(":scope > .ui-button")
      .evaluateAll((elements) =>
        elements.map((element) => ({
          bottom: element.getBoundingClientRect().bottom,
          radius: getComputedStyle(element).borderStartStartRadius,
          top: element.getBoundingClientRect().top,
        })),
      )
    expect(second.top - first.bottom).toBeLessThan(2)
    expect(second.radius).toBe("0px")
  },
  ["html"],
)

interaction(
  "control-group",
  "Variants",
  "a filled control border set on the group joins its buttons by their borders",
  async ({ root }) => {
    const group = root.locator(".ui-control-group.ui-tonal")

    await group.evaluate((element) =>
      element.style.setProperty(
        "--ui-control-border-color-filled",
        "oklch(0.5 0.2 30)",
      ),
    )
    await group.evaluate((element) =>
      Promise.all(
        element
          .getAnimations({ subtree: true })
          .map(({ finished }) => finished),
      ),
    )
    expect(
      await group.evaluate((element) => getComputedStyle(element).columnGap),
    ).toBe("0px")
    const sides = await group
      .locator(":scope > .ui-button")
      .evaluateAll((elements) =>
        elements.map((element) => {
          const style = getComputedStyle(element)
          return [style.borderInlineStartColor, style.borderInlineEndColor]
        }),
      )
    expect(sides.filter(([start, end]) => start !== end)).toEqual([])
  },
  ["html"],
)

const nextButtonPoint = (carousel: Locator) =>
  carousel.evaluate((element) => {
    const style = getComputedStyle(element, "::scroll-button(inline-end)")
    let block = element.parentElement
    while (block && getComputedStyle(block).position === "static") {
      block = block.parentElement
    }
    const edge = (block ?? document.documentElement).getBoundingClientRect()
    const box = element.getBoundingClientRect()
    return {
      x: edge.right - parseFloat(style.right) - parseFloat(style.width) / 2,
      y: box.top + box.height / 2,
    }
  })

interaction(
  "carousel",
  "WholePhotos",
  "--_media-fit: contain shows portrait and landscape photos whole",
  async ({ root }) => {
    const images = root.locator("img")
    await expect(images).toHaveCount(4)
    for (const image of await images.all()) {
      expect(await computed(image, "object-fit")).toBe("contain")
    }
  },
)

interaction(
  "carousel",
  "Basics",
  "the next button scrolls the carousel",
  async ({ page, root }) => {
    const carousel = root.locator(".ui-carousel")

    await needs(page, "::scroll-button()", () =>
      CSS.supports("selector(::scroll-button(*))"),
    )

    await carousel.scrollIntoViewIfNeeded()
    const point = await nextButtonPoint(carousel)
    await page.mouse.click(point.x, point.y)
    await expect
      .poll(() => carousel.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(0)
  },
)

interaction(
  "carousel",
  "Basics",
  "the next button stays above items whose content sets a z-index",
  async ({ page, root }) => {
    const carousel = root.locator(".ui-carousel")

    await needs(page, "::scroll-button()", () =>
      CSS.supports("selector(::scroll-button(*))"),
    )

    await carousel.evaluate((element) => {
      element.classList.remove("ui-buttons-outside")
      for (const card of element.querySelectorAll<HTMLElement>(".ui-card")) {
        card.style.position = "relative"
        card.style.zIndex = "10"
      }
    })
    await carousel.scrollIntoViewIfNeeded()
    const point = await nextButtonPoint(carousel)
    await page.mouse.click(point.x, point.y)
    await expect
      .poll(() => carousel.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(0)
  },
)

interaction(
  "card",
  "ClickableButton",
  "a card button looks like a card link and covers the card, and a disabled one leaves it without a hover border",
  async ({ page, root }) => {
    const cards = root.locator(".ui-card")
    const borderOf = (index: number) =>
      cards
        .nth(index)
        .evaluate((element) => getComputedStyle(element).borderTopColor)
    const hoverEnd = async (index: number) => {
      const box = (await cards.nth(index).boundingBox())!
      await page.mouse.move(box.x + box.width - 8, box.y + box.height - 8)
      await settle(cards.nth(index))
    }

    const enabled = root.getByRole("button", { name: "Lesson 1" })
    const disabled = root.getByRole("button", { name: "Lesson 2" })
    for (const button of [enabled, disabled]) {
      await expect(button).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
      await expect(button).toHaveCSS("padding", "0px")
      await expect(button).toHaveCSS("text-align", "start")
    }
    await expect(enabled).toHaveCSS("cursor", "pointer")
    await expect(disabled).toHaveCSS("cursor", "not-allowed")

    await cards.nth(1).scrollIntoViewIfNeeded()
    await page.mouse.move(0, 0)
    const rest = await borderOf(1)
    await hoverEnd(1)
    expect(await borderOf(1)).toBe(rest)
    await expect(disabled).toHaveCSS("text-decoration-line", "none")
    await hoverEnd(0)
    await expect.poll(() => borderOf(0)).not.toBe(rest)
    await expect(enabled).toHaveCSS("text-decoration-line", "underline")
  },
)

const markerPoint = (carousel: Locator, index: number) =>
  carousel.evaluate((element, index) => {
    const style = getComputedStyle(element)
    const group = getComputedStyle(element, "::scroll-marker-group")
    const marker = getComputedStyle(element.children[0], "::scroll-marker")
    const box = element.getBoundingClientRect()
    const start = box.left + parseFloat(style.marginInlineStart)
    const end = box.right - parseFloat(style.marginInlineEnd)
    const size = parseFloat(marker.inlineSize)
    const gap = parseFloat(group.columnGap) || 0
    const count = element.children.length
    const row = count * size + (count - 1) * gap
    return {
      x: (start + end) / 2 - row / 2 + index * (size + gap) + size / 2,
      y:
        box.bottom +
        parseFloat(group.marginBlockStart) +
        parseFloat(marker.blockSize) / 2,
    }
  }, index)

const currentMarker = (carousel: Locator) =>
  carousel.evaluate((element) => {
    const colors = [...element.children].map(
      (item) => getComputedStyle(item, "::scroll-marker").backgroundColor,
    )
    return colors.findIndex(
      (color) => colors.filter((other) => other === color).length === 1,
    )
  })

interaction(
  "carousel",
  "Basics",
  "a marker scrolls to its item and shows as current",
  async ({ page, root }) => {
    const carousel = root.locator(".ui-carousel")

    await needs(page, "::scroll-marker", () =>
      CSS.supports("selector(::scroll-marker)"),
    )

    await carousel.scrollIntoViewIfNeeded()
    expect(await currentMarker(carousel)).toBe(0)
    const point = await markerPoint(carousel, 2)
    await page.mouse.click(point.x, point.y)
    await expect.poll(() => currentMarker(carousel)).toBe(2)
    await expect
      .poll(() =>
        carousel.evaluate((element) => {
          const box = element.getBoundingClientRect()
          const item = element.children[2].getBoundingClientRect()
          return item.left >= box.left && item.left < box.left + box.width / 2
        }),
      )
      .toBe(true)
  },
)

interaction(
  "carousel",
  "Basics",
  "the markers are tabs, and Tab stops once on them",
  async ({ page, root }) => {
    const carousel = root.locator(".ui-carousel")

    await needs(page, "::scroll-marker", () =>
      CSS.supports("selector(::scroll-marker)"),
    )

    const modes = await page.evaluate(() =>
      CSS.supports("scroll-marker-group", "after tabs"),
    )
    expect(await computed(carousel, "scroll-marker-group")).toBe(
      modes ? "after tabs" : "after",
    )
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send("Accessibility.getFullAXTree")
    const markers = nodes
      .filter(({ name }) => /^Slide \d+$/.test(String(name?.value)))
      .map(({ role }) => String(role?.value))
    expect(markers).not.toEqual([])
    expect(markers.filter((role) => role !== "tab")).toEqual([])

    await carousel.evaluate((element) => {
      for (const [place, text] of [
        ["before", "Before"],
        ["after", "After"],
      ] as const) {
        const button = document.createElement("button")
        button.textContent = text
        element[place](button)
      }
    })
    const after = root.getByRole("button", { name: "After" })
    await root.getByRole("button", { name: "Before" }).focus()
    const stops = []
    for (let press = 0; press < 10; press++) {
      await page.keyboard.press("Tab")
      if (await after.evaluate((button) => button === document.activeElement))
        break
      stops.push(press)
    }
    expect(stops).toHaveLength(3)
  },
  ["html"],
)

interaction(
  "carousel",
  "Basics",
  "a carousel jumps instead of scrolling smoothly when motion is off",
  async ({ page, root }) => {
    const carousel = root.locator(".ui-carousel")

    await needs(page, "::scroll-marker", () =>
      CSS.supports("selector(::scroll-marker)"),
    )

    expect(await computed(carousel, "scroll-behavior")).toBe("smooth")
    await page.emulateMedia({ reducedMotion: "reduce" })
    await expect.poll(() => computed(carousel, "scroll-behavior")).toBe("auto")
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await expect
      .poll(() => computed(carousel, "scroll-behavior"))
      .toBe("smooth")

    await carousel.evaluate((element) => element.classList.add("ui-motion-off"))
    expect(await computed(carousel, "scroll-behavior")).toBe("auto")
    await carousel.scrollIntoViewIfNeeded()
    const point = await markerPoint(carousel, 4)
    await page.mouse.click(point.x, point.y)
    const left = await carousel.evaluate((element) => element.scrollLeft)
    expect(left).toBeGreaterThan(0)
    await page.waitForTimeout(300)
    expect(await carousel.evaluate((element) => element.scrollLeft)).toBe(left)
  },
)

interaction(
  "chip",
  "Disabled",
  "a disabled link chip has no href",
  async ({ root }) => {
    const chip = root.locator("a.ui-chip")

    await expect(chip).toHaveText("Tonal link")
    await expect(chip).toHaveAttribute("aria-disabled", "true")
    await expect(chip).not.toHaveAttribute("href")
  },
)

interaction(
  "form",
  "FieldsetRequired",
  "a fieldset with a required field shows the required mark",
  async ({ root }) => {
    const legend = root.locator("legend, .ui-legend").first()

    await expect(legend).toHaveText("Delivery")
    expect(await computed(legend, "content", "::after")).toContain('"*"')
  },
)

interaction(
  "menu",
  "Basics",
  "menu opens from its trigger and closes on an item",
  async ({ page, root }) => {
    const trigger = root.getByRole("button", { name: "Options" })
    const menu = root.locator("menu.ui-menu")

    await expect(menu).toBeHidden()
    const resting = await computed(trigger, "background-color")
    await trigger.click()
    await expect(menu).toBeVisible()
    await page.mouse.move(0, 0)
    await expect
      .poll(() => computed(trigger, "background-color"))
      .not.toBe(resting)
    await menu.getByRole("button", { name: "Delete" }).click()
    await expect(menu).toBeHidden()
  },
)

interaction(
  "menu",
  "Basics",
  "menu rows paint no background at rest, so the menu's surface color and image show the same on the rows as between them",
  async ({ page, root }) => {
    const menu = root.locator("menu.ui-menu")

    await root.getByRole("button", { name: "Options" }).click()
    await expect(menu).toBeVisible()
    await page.mouse.move(0, 0)
    const rows = await menu.locator("li, li > :is(a, button)").all()
    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) {
      expect(await computed(row, "background-color")).toBe("rgba(0, 0, 0, 0)")
    }
  },
)

interaction(
  "menu",
  "Horizontal",
  "a horizontal menu lays its items out in one row that fits them",
  async ({ root }) => {
    const menu = root.locator("menu.ui-menu")

    await root.getByRole("button", { name: "React" }).click()
    await expect(menu).toBeVisible()
    await settle(menu)
    const items = await menu.getByRole("button").all()
    const boxes = await Promise.all(items.map((item) => item.boundingBox()))
    const tops = new Set(boxes.map((box) => Math.round(box!.y)))
    const width = (await menu.boundingBox())!.width
    const itemsWidth = boxes.reduce((sum, box) => sum + box!.width, 0)

    expect(items).toHaveLength(5)
    expect(tops.size).toBe(1)
    expect(width).toBeLessThan(itemsWidth * 1.5)
    await menu.getByRole("button", { name: "Party" }).click()
    await expect(menu).toBeHidden()
  },
)

interaction(
  "menu",
  "Basics",
  "an open menu closes when a client router navigates",
  async ({ page, root }) => {
    await needs(page, "the Navigation API", () => "navigation" in window)
    await root.getByRole("button", { name: "Options" }).click()
    const menu = root.locator("menu.ui-menu")
    await expect(menu).toBeVisible()
    await page.evaluate(() => history.pushState({}, "", "elsewhere/"))
    await expect(menu).toBeHidden()
  },
  SCRIPTED,
)

interaction(
  "menu",
  "Basics",
  "an open menu stays open when a script only changes the query, and closes on a hash navigation and Back",
  async ({ page, root }) => {
    await needs(page, "the Navigation API", () => "navigation" in window)
    const trigger = root.getByRole("button", { name: "Options" })
    const menu = root.locator("menu.ui-menu")
    await trigger.click()
    await expect(menu).toBeVisible()
    await page.evaluate(() => history.replaceState({}, "", "?sort=asc"))
    await page.evaluate(() => history.pushState({}, "", "?sort=desc"))
    await expect
      .poll(() => page.evaluate(() => location.search))
      .toBe("?sort=desc")
    await expect(menu).toBeVisible()

    await page.evaluate(() => history.back())
    await expect(menu).toBeHidden()
    await expect
      .poll(() => page.evaluate(() => location.search))
      .toBe("?sort=asc")

    await trigger.click()
    await expect(menu).toBeVisible()
    await page.evaluate(() => {
      location.hash = "menu-closes"
    })
    await expect(menu).toBeHidden()
  },
  SCRIPTED,
)

interaction(
  "menu",
  "Basics",
  "a link item closes the menu on click, also when the link is handled in place",
  async ({ page, root }) => {
    await page.evaluate(() =>
      document.addEventListener("click", (event) => {
        if ((event.target as Element).closest("a")) event.preventDefault()
      }),
    )
    await root.getByRole("button", { name: "Options" }).click()
    const menu = root.locator("menu.ui-menu")
    await expect(menu).toBeVisible()
    await menu.getByRole("link", { name: "Help" }).click()
    await expect(menu).toBeHidden()
  },
)

interaction(
  "menu",
  "Basics",
  "an item that submits a form closes the menu on click",
  async ({ page, root }) => {
    await root.getByRole("button", { name: "Options" }).click()
    const menu = root.locator("menu.ui-menu")
    await expect(menu).toBeVisible()
    await menu.evaluate((element) => {
      const form = document.createElement("form")
      form.id = "menu-submit-form"
      form.addEventListener("submit", (event) => {
        event.preventDefault()
        document.body.dataset.submitted = "true"
      })
      document.body.append(form)
      const item = [...element.querySelectorAll("button")].find((button) =>
        button.textContent?.includes("Duplicate"),
      )!
      item.removeAttribute("command")
      item.removeAttribute("commandfor")
      item.setAttribute("form", form.id)
      item.type = "submit"
    })
    await menu.getByRole("button", { name: "Duplicate" }).click()
    await expect(page.locator("body")).toHaveAttribute("data-submitted", "true")
    await expect(menu).toBeHidden()
  },
)

interaction(
  "menu",
  "Current",
  "an item with aria-current true looks current",
  async ({ page, root }) => {
    await root.getByRole("button", { name: "Language" }).click()
    await page.mouse.move(0, 0)
    const background = (name: string) =>
      computed(root.getByRole("button", { name }), "background-color")

    await expect
      .poll(() => background("English"))
      .not.toBe(await background("Svenska"))
  },
)

interaction(
  "menu",
  "Basics",
  "menu closes with Escape and returns focus to the trigger",
  async ({ page, root }) => {
    const trigger = root.getByRole("button", { name: "Options" })
    const menu = root.locator("menu.ui-menu")

    await trigger.focus()
    await page.keyboard.press("Enter")
    await expect(menu).toBeVisible()
    await page.keyboard.press("Tab")
    await expectFocusWithin(menu)
    await page.keyboard.press("Escape")
    await expect(menu).toBeHidden()
    await expect(trigger).toBeFocused()
  },
)

interaction(
  "menu",
  "Submenu",
  "a submenu closes with Escape and returns focus to its item, and the root menu stays open until the next Escape",
  async ({ page, root }) => {
    const trigger = root.getByRole("button", { name: "File" })
    const menu = root.locator("menu.ui-menu").first()
    const submenu = menu.locator("menu.ui-menu")
    const item = menu.getByRole("button", { name: "Export" })

    await trigger.focus()
    await page.keyboard.press("Enter")
    await expect(menu).toBeVisible()
    await item.focus()
    await page.keyboard.press("Enter")
    await expect(submenu).toBeVisible()
    await submenu.getByRole("button", { name: "PDF" }).focus()
    await page.keyboard.press("Escape")
    await expect(submenu).toBeHidden()
    await expect(menu).toBeVisible()
    await expect(item).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(menu).toBeHidden()
    await expect(trigger).toBeFocused()
  },
)

interaction(
  "menu",
  "Submenu",
  "an item in a submenu closes the whole menu and returns focus to the trigger",
  async ({ page, root }) => {
    const trigger = root.getByRole("button", { name: "File" })
    const menu = root.locator("menu.ui-menu").first()

    await trigger.focus()
    await page.keyboard.press("Enter")
    await menu.getByRole("button", { name: "Export" }).focus()
    await page.keyboard.press("Enter")
    await menu.getByRole("button", { name: "PDF" }).focus()
    await page.keyboard.press("Enter")
    await expect(menu).toBeHidden()
    await expect(trigger).toBeFocused()
  },
)

interaction(
  "menu",
  "Basics",
  "in a browser with focusgroup, the arrow keys, Home and End move between the items of an open menu, skipping disabled ones and wrapping, and the menu is one tab stop",
  async ({ page, root }) => {
    await needs(page, "focusgroup", () => "focusGroup" in HTMLElement.prototype)
    const trigger = root.getByRole("button", { name: "Options" })
    const menu = root.locator("menu.ui-menu")
    const item = (name: string) => menu.getByRole("button", { name })

    await trigger.focus()
    await page.keyboard.press("Enter")
    await expect(menu).toBeVisible()
    await page.keyboard.press("Tab")
    await expect(item("Edit")).toBeFocused()
    await page.keyboard.press("ArrowDown")
    await expect(item("Duplicate")).toBeFocused()
    await page.keyboard.press("ArrowDown")
    await expect(menu.getByRole("link", { name: "Help" })).toBeFocused()
    await page.keyboard.press("End")
    await expect(item("Delete")).toBeFocused()
    await page.keyboard.press("ArrowDown")
    await expect(item("Edit")).toBeFocused()
    await page.keyboard.press("ArrowUp")
    await expect(item("Delete")).toBeFocused()
    await page.keyboard.press("Home")
    await expect(item("Edit")).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(trigger).toBeFocused()
    await expect(menu).toBeVisible()
  },
)

interaction(
  "menu",
  "Horizontal",
  "in a browser with focusgroup, Left Arrow and Right Arrow move between the items of a horizontal menu",
  async ({ page, root }) => {
    await needs(page, "focusgroup", () => "focusGroup" in HTMLElement.prototype)
    const menu = root.locator("menu.ui-menu")

    await root.getByRole("button", { name: "React" }).focus()
    await page.keyboard.press("Enter")
    await expect(menu).toBeVisible()
    await page.keyboard.press("Tab")
    await expect(menu.getByRole("button", { name: "Thumbs up" })).toBeFocused()
    await page.keyboard.press("ArrowRight")
    await expect(menu.getByRole("button", { name: "Heart" })).toBeFocused()
    await page.keyboard.press("ArrowDown")
    await expect(menu.getByRole("button", { name: "Heart" })).toBeFocused()
    await page.keyboard.press("ArrowLeft")
    await expect(menu.getByRole("button", { name: "Thumbs up" })).toBeFocused()
  },
)

interaction(
  "menu",
  "Basics",
  "menu closes on an outside click",
  async ({ page, root }) => {
    const menu = root.locator("menu.ui-menu")

    await root.getByRole("button", { name: "Options" }).click()
    await expect(menu).toBeVisible()
    await expect(menu.getByRole("button", { name: "Archive" })).toBeDisabled()
    await page.mouse.click(1, 1)
    await expect(menu).toBeHidden()
  },
)

interaction(
  "menu",
  "Manual",
  "a manual menu stays open until Done",
  async ({ page, root }) => {
    const menu = root.locator("menu.ui-menu")

    await root.getByRole("button", { name: "View" }).click()
    await expect(menu).toBeVisible()
    await page.keyboard.press("Escape")
    await page.mouse.click(1, 1)
    await menu.getByRole("button", { name: "Zoom in" }).click()
    await expect(menu).toBeVisible()

    await menu.getByRole("button", { name: "Done" }).click()
    await expect(menu).toBeHidden()
  },
)

interaction(
  "menu",
  "Submenu",
  "submenu opens from its item and an item in it closes both",
  async ({ page, root }) => {
    failsIn(
      page.context().browser()!.browserType().name(),
      "WEBKIT_TOP_LAYER_ANCHOR",
    )
    const menu = root.locator("menu.ui-menu").first()
    const submenu = menu.locator("menu.ui-menu")

    await root.getByRole("button", { name: "File" }).click()
    await expect(menu).toBeVisible()
    await expect(submenu).toBeHidden()
    await menu.getByRole("button", { name: "Export" }).click()
    await expect(submenu).toBeVisible()
    await submenu.getByRole("button", { name: "PDF" }).click()
    await expect(submenu).toBeHidden()
    await expect(menu).toBeHidden()
  },
)

const openPopover = async (trigger: Locator, popover: Locator) => {
  await trigger.click()
  await expect(popover).toBeVisible()
  await expect.poll(() => computed(popover, "scale")).toBe("1")
  await settle(popover)
  const [box, anchor] = await Promise.all([
    popover.boundingBox(),
    trigger.boundingBox(),
  ])
  return { anchor: anchor!, box: box! }
}

interaction(
  "popover",
  "Basics",
  "popover opens below its trigger, and Esc and a click outside close it",
  async ({ page, root }) => {
    const trigger = root.getByRole("button", { name: "Shipping" })
    const popover = root.locator("div.ui-popover")

    await expect(popover).toBeHidden()
    const { anchor, box } = await openPopover(trigger, popover)
    expect(Math.round(box.x)).toBe(Math.round(anchor.x))
    expect(box.y).toBeGreaterThan(anchor.y + anchor.height)
    await page.keyboard.press("Escape")
    await expect(popover).toBeHidden()
    await expect(trigger).toBeFocused()
    await openPopover(trigger, popover)
    await page.mouse.click(1, 1)
    await expect(popover).toBeHidden()
  },
)

interaction(
  "popover",
  "Placement",
  "popover sides and alignments place it around its trigger",
  async ({ root }) => {
    await root.evaluate((element) => (element.style.justifyItems = "center"))
    const place = async (name: string) => {
      const trigger = root.getByRole("button", { name })
      const popover = root.locator(
        `#${await trigger.getAttribute("commandfor")}`,
      )
      const placed = await openPopover(trigger, popover)
      await trigger.click()
      await expect(popover).toBeHidden()
      return placed
    }

    const above = await place("Block start")
    expect(above.box.y + above.box.height).toBeLessThan(above.anchor.y)

    const center = await place("Align center")
    expect(Math.round(center.box.x + center.box.width / 2)).toBe(
      Math.round(center.anchor.x + center.anchor.width / 2),
    )

    const end = await place("Align end")
    expect(Math.round(end.box.x + end.box.width)).toBe(
      Math.round(end.anchor.x + end.anchor.width),
    )
  },
)

interaction(
  "popover",
  "MatchWidth",
  "a popover with matchWidth is as wide as its trigger",
  async ({ root }) => {
    const { anchor, box } = await openPopover(
      root.getByRole("button"),
      root.locator("div.ui-popover"),
    )
    expect(Math.round(box.width)).toBe(Math.round(anchor.width))
  },
)

interaction(
  "popover",
  "Form",
  "Tab moves from the trigger into the popover and a hide-popover button closes it",
  async ({ page, root }) => {
    const trigger = root.getByRole("button", { name: "Rename" })
    const popover = root.getByRole("dialog", { name: "Rename setlist" })

    await trigger.focus()
    await page.keyboard.press("Enter")
    await expect(popover).toBeVisible()
    await page.keyboard.press("Tab")
    await expect(popover.getByRole("textbox", { name: "Name" })).toBeFocused()
    await popover.getByRole("button", { name: "Save" }).click()
    await expect(popover).toBeHidden()
  },
)

interaction(
  "popover",
  "Manual",
  "a manual popover stays open on Esc and a click outside",
  async ({ page, root }) => {
    const trigger = root.getByRole("button", { name: "Tips" })
    const popover = root.locator("div.ui-popover")

    await trigger.click()
    await expect(popover).toBeVisible()
    await page.keyboard.press("Escape")
    await page.mouse.click(1, 1)
    await expect(popover).toBeVisible()
    await popover.getByRole("button", { name: "Got it" }).click()
    await expect(popover).toBeHidden()
  },
)

interaction(
  "rating",
  "Input",
  "a rating input moves its checked star to the one chosen",
  async ({ root }) => {
    const three = root.getByRole("radio", { name: "3 stars" })
    const five = root.getByRole("radio", { name: "5 stars" })
    await expect(three).toBeChecked()
    await five.check()
    await expect(five).toBeChecked()
    await expect(three).not.toBeChecked()
  },
)

interaction(
  "rating",
  "Input",
  "a rating input fills the stars up to the checked or hovered one",
  async ({ page, root }) => {
    const rating = root.locator(".ui-rating")
    const stars = rating.locator('input:not([value="0"])')
    const accent = await resolveColor(rating, "var(--_accent)")
    const filled = () =>
      stars.evaluateAll(
        (inputs, color) =>
          inputs.map(
            (input) =>
              getComputedStyle(input, "::before").backgroundColor === color,
          ),
        accent,
      )

    await page.mouse.move(0, 0)
    await expect.poll(filled).toEqual([true, true, true, false, false])

    await root.getByRole("radio", { name: "5 stars" }).hover()
    await expect.poll(filled).toEqual([true, true, true, true, true])
    await root.getByRole("radio", { name: "1 star" }).hover()
    await expect.poll(filled).toEqual([true, false, false, false, false])
    await root.getByRole("radio", { name: "No rating" }).hover()
    await expect.poll(filled).toEqual([false, false, false, false, false])
    await page.mouse.move(0, 0)
    await expect.poll(filled).toEqual([true, true, true, false, false])

    await root.getByRole("radio", { name: "3 stars" }).focus()
    await page.keyboard.press("ArrowRight")
    await expect(root.getByRole("radio", { name: "4 stars" })).toBeChecked()
    await expect.poll(filled).toEqual([true, true, true, true, false])
    await page.keyboard.press("ArrowLeft")
    await page.keyboard.press("ArrowLeft")
    await expect(root.getByRole("radio", { name: "2 stars" })).toBeChecked()
    await expect.poll(filled).toEqual([true, true, false, false, false])

    await root.getByRole("radio", { name: "No rating" }).check()
    await page.mouse.move(0, 0)
    await expect.poll(filled).toEqual([false, false, false, false, false])
  },
)

interaction(
  "one-time-code",
  "Basics",
  "a one-time code takes no more characters than its length",
  async ({ root }) => {
    const input = root.getByRole("textbox", { name: "Verification code" })

    await expect(input).toHaveAttribute("maxlength", "6")
    await input.pressSequentially("12345678")
    await expect(input).toHaveValue("123456")
  },
)

interaction(
  "one-time-code",
  "Basics",
  "a one-time code is named by its label and described by its end text",
  async ({ root }) => {
    const input = root.getByRole("textbox", {
      exact: true,
      name: "Verification code",
    })

    await expect(input).toHaveAccessibleDescription(
      "The code expires in 10 minutes.",
    )
  },
)

interaction(
  "one-time-code",
  "Basics",
  "a required one-time code only looks invalid once the user leaves it incomplete",
  async ({ page, root }) => {
    const input = root.getByRole("textbox", { name: "Verification code" })
    const field = root.locator(".ui-field-container")
    const cells = () => computed(field, "background-color", "::before")
    const invalid = await resolveColor(field, "var(--ui-invalid)")

    await page.mouse.move(0, 0)
    const initial = await cells()
    expect(initial).not.toBe(invalid)

    await input.focus()
    await page.keyboard.type("12")
    await page.keyboard.press("Tab")
    await expect.poll(cells).toBe(invalid)

    await input.focus()
    await page.keyboard.type("3456")
    await page.keyboard.press("Tab")
    await expect(input).toHaveValue("123456")
    await expect.poll(cells).toBe(initial)
  },
)

interaction(
  "message",
  "Attachments",
  "a card in an outgoing message keeps the text color of an incoming one",
  async ({ root }) => {
    const [incoming, outgoing] = await root
      .locator(".ui-card .ui-icon")
      .evaluateAll((icons) => icons.map((icon) => getComputedStyle(icon).color))

    expect(outgoing).toBe(incoming)
  },
)

interaction(
  "message",
  "Reactions",
  "reactions sit on the bubble's bottom edge and a checked one keeps the focus ring color",
  async ({ page, root }) => {
    const message = root.locator(".ui-message").first()
    const bubble = await message.locator(".ui-content").boundingBox()
    const pill = message.locator(".ui-toggle-button").first()
    const box = await pill.boundingBox()

    expect(box!.y).toBeLessThan(bubble!.y + bubble!.height)
    expect(box!.y + box!.height).toBeGreaterThan(bubble!.y + bubble!.height)

    await expect(pill.getByRole("checkbox")).toBeChecked()
    await pill.getByRole("checkbox").focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    expect(await computed(pill, "outline-color")).toBe(
      await resolveColor(root, "var(--ui-focus-ring-color)"),
    )
  },
)

interaction(
  "message",
  "Reactions",
  "the add reaction button shows on hover and focus and its menu returns focus after a pick",
  async ({ page, root }) => {
    const message = root.locator(".ui-message").first()
    const actions = message.locator(".ui-actions")
    const add = message.getByRole("button", { name: "Add reaction" })
    const menu = message.locator("menu.ui-menu")
    const opacity = () => computed(actions, "opacity")

    await page.mouse.move(0, 0)
    await expect.poll(opacity).toBe("0")
    await message.locator(".ui-content").hover()
    await expect.poll(opacity).toBe("1")
    await page.mouse.move(0, 0)
    await expect.poll(opacity).toBe("0")
    await add.focus()
    await expect.poll(opacity).toBe("1")

    await page.keyboard.press("Enter")
    await expect(menu).toBeVisible()
    await page.mouse.move(0, 0)
    await add.blur()
    await expect.poll(opacity).toBe("1")
    const menuBox = (await menu.boundingBox())!
    const addBox = (await add.boundingBox())!
    expect(menuBox.y + menuBox.height).toBeLessThanOrEqual(addBox.y)

    await menu.getByRole("button", { name: "Party" }).click()
    await expect(menu).toBeHidden()
    await expect(add).toBeFocused()
  },
)

interaction(
  "message",
  "Reactions",
  "a suggested reaction under a message shows with the actions, and a used one always shows",
  async ({ page, root }) => {
    const message = root.locator(".ui-message").first()
    const suggested = message.locator(".ui-toggle-button").first()
    const used = message.locator(".ui-toggle-button").nth(1)
    await suggested.evaluate((pill) => {
      pill.classList.add("ui-suggested")
      pill.querySelector("input")!.checked = false
    })
    const opacity = (pill: Locator) => () => computed(pill, "opacity")

    await page.mouse.move(0, 0)
    await expect.poll(opacity(suggested)).toBe("0")
    await expect.poll(opacity(used)).toBe("1")
    await message.locator(".ui-content").hover()
    await expect.poll(opacity(suggested)).toBe("1")
    await page.mouse.move(0, 0)
    await expect.poll(opacity(suggested)).toBe("0")
    await suggested.getByRole("checkbox").focus()
    await expect.poll(opacity(suggested)).toBe("1")
  },
  ["html"],
)

interaction(
  "message",
  "Basics",
  "a paragraph in a message takes the direction of its own text in a right-to-left list",
  async ({ root }) => {
    const paragraph = root
      .locator(".ui-message > .ui-content > p:not(.ui-header, .ui-footer)")
      .first()
    const [first, last] = await paragraph.evaluate((element) => {
      element.closest(".ui-message-list")!.setAttribute("dir", "rtl")
      element.textContent = "Can we buy fish fingers?"
      const text = element.firstChild!
      const x = (offset: number) => {
        const range = document.createRange()
        range.setStart(text, offset)
        range.setEnd(text, offset + 1)
        return range.getBoundingClientRect().x
      }
      return [x(0), x(text.textContent!.length - 1)]
    })
    expect(last).toBeGreaterThan(first)
  },
  ["html"],
)

const reactionRequests = async (root: Locator) => {
  await root.evaluate(async (element) => {
    await customElements.whenDefined("opui-reactions")
    const store = element as HTMLElement & { requests?: unknown[] }
    store.requests = []
    element.addEventListener("reaction", (event) =>
      store.requests!.push((event as CustomEvent).detail),
    )
  })
  return () =>
    root.evaluate(
      (element) => (element as HTMLElement & { requests: unknown[] }).requests,
    )
}

const callReactions = (
  reactions: Locator,
  method: "announce" | "delete" | "set",
  ...args: unknown[]
) =>
  reactions.evaluate(
    (element, [name, params]) =>
      (element as unknown as Record<string, (...rest: unknown[]) => void>)[
        name as string
      ](...(params as unknown[])),
    [method, args] as const,
  )

interaction(
  "message",
  "Reactions",
  "a click on a reaction asks for the change and leaves the pill as it is",
  async ({ page, root }) => {
    const requests = await reactionRequests(root)
    const thumbs = root.getByRole("checkbox", { name: "Thumbs up, 2" })
    const party = root.getByRole("checkbox", { name: "Party, 1" })

    const pill = (name: string) =>
      root
        .locator(".ui-toggle-button")
        .filter({ has: page.getByRole("checkbox", { name }) })

    await pill("Party, 1").click()
    await expect(party).not.toBeChecked()
    await pill("Thumbs up, 2").click()
    await expect(thumbs).toBeChecked()
    await party.focus()
    await page.keyboard.press("Space")
    await expect(party).not.toBeChecked()
    await expect.poll(requests).toEqual([
      { checked: true, value: "tada" },
      { checked: false, value: "+1" },
      { checked: true, value: "tada" },
    ])
  },
)

interaction(
  "message",
  "Reactions",
  "picking an emoji asks to add it, or to remove one you already reacted with",
  async ({ page, root }) => {
    const requests = await reactionRequests(root)
    const message = root.locator(".ui-message").first()
    const add = message.getByRole("button", { name: "Add reaction" })
    const menu = message.locator("menu.ui-menu")

    await add.focus()
    await page.keyboard.press("Enter")
    await menu.getByRole("button", { name: "Heart" }).click()
    await expect(menu).toBeHidden()
    await expect(add).toBeFocused()
    await page.keyboard.press("Enter")
    await menu.getByRole("button", { name: "Thumbs up" }).click()
    await expect(menu).toBeHidden()
    await expect(
      message.getByRole("checkbox", { name: "Thumbs up, 2" }),
    ).toBeChecked()
    await expect.poll(requests).toEqual([
      { checked: true, value: "heart" },
      { checked: false, value: "+1" },
    ])
  },
)

interaction(
  "message",
  "Reactions",
  "set, delete and announce apply the reply, and the row closes up when empty",
  async ({ root }) => {
    await root.evaluate(() => customElements.whenDefined("opui-reactions"))
    const [first, second] = await root.locator("opui-reactions").all()
    const call = callReactions

    await call(first, "set", "heart", {
      checked: true,
      label: "Heart, 1",
      text: "❤️ 1",
    })
    const heart = first.getByRole("checkbox", { name: "Heart, 1" })
    await expect(heart).toBeChecked()
    await expect(heart).toHaveAttribute("name", "reaction")
    await expect(first.locator(".ui-toggle-button").last()).toHaveText("❤️ 1")

    await call(first, "set", "+1", {
      checked: false,
      label: "Thumbs up, 1",
      text: "👍 1",
    })
    const thumbs = first.getByRole("checkbox", { name: "Thumbs up, 1" })
    await expect(thumbs).not.toBeChecked()
    await expect(first.locator(".ui-toggle-button").first()).toHaveText("👍 1")

    const party = first.getByRole("checkbox", { name: "Party, 1" })
    await party.focus()
    await call(first, "delete", "tada")
    await expect(party).toHaveCount(0)
    await expect(heart).toBeFocused()

    await call(first, "announce", "Heart added")
    await expect(first.getByRole("status")).toHaveText("Heart added")

    const bottom = root.locator(".ui-message").nth(1).locator(".ui-bottom")
    expect(await computed(bottom, "margin-block-start")).not.toBe("0px")
    await call(second, "delete", "heart")
    expect(await computed(bottom, "margin-block-start")).toBe("0px")
    expect((await bottom.boundingBox())!.height).toBe(0)
  },
  ["html"],
)

interaction(
  "message",
  "QuickReaction",
  "the quick reaction comes first, dashed and without a count until it is used, and a click asks to check it",
  async ({ page, root }) => {
    const requests = await reactionRequests(root)
    const [unused, used] = await root.locator("opui-reactions").all()
    const pills = unused.locator(".ui-toggle-button")
    const quick = unused.getByRole("checkbox", {
      exact: true,
      name: "Thumbs up",
    })

    await expect(pills).toHaveCount(1)
    await expect(pills).toHaveClass(/ui-suggested/)
    await expect(pills).toHaveText("👍")
    await expect(quick).not.toBeChecked()
    expect(await computed(pills, "border-top-style")).toBe("dashed")

    const usedPills = used.locator(".ui-toggle-button")
    await expect(usedPills).toHaveText(["👍 3", "🎉 1"])
    await expect(usedPills.first()).not.toHaveClass(/ui-suggested/)
    await expect(
      used.getByRole("checkbox", { name: "Thumbs up, 3" }),
    ).toBeChecked()
    expect(await computed(usedPills.first(), "border-top-style")).toBe("solid")

    const add = unused.getByRole("button", { name: "Add reaction" })
    const pillBox = (await pills.boundingBox())!
    const addBox = (await add.boundingBox())!
    expect(addBox.x).toBeGreaterThanOrEqual(pillBox.x + pillBox.width)
    expect(
      Math.abs(addBox.y + addBox.height / 2 - pillBox.y - pillBox.height / 2),
    ).toBeLessThanOrEqual(1)

    await pills.click()
    await expect(quick).not.toBeChecked()
    await expect(pills).toHaveClass(/ui-suggested/)
    await expect.poll(requests).toEqual([{ checked: true, value: "+1" }])

    await page.emulateMedia({ forcedColors: "active" })
    expect(await computed(pills, "border-top-style")).toBe("dashed")
    expect(await computed(usedPills.first(), "border-top-style")).toBe("solid")
    await page.emulateMedia({ forcedColors: "none" })
  },
)

interaction(
  "message",
  "QuickReaction",
  "set fills the quick reaction in place, and delete returns it to unused and keeps focus on it",
  async ({ root }) => {
    await root.evaluate(() => customElements.whenDefined("opui-reactions"))
    const [first, second] = await root.locator("opui-reactions").all()
    const pills = first.locator(".ui-toggle-button")
    const quick = pills.first().getByRole("checkbox")

    await quick.focus()
    await callReactions(first, "set", "+1", {
      checked: true,
      label: "Thumbs up, 1",
      text: "👍 1",
    })
    await expect(pills).toHaveCount(1)
    await expect(pills).not.toHaveClass(/ui-suggested/)
    await expect(pills).toHaveText("👍 1")
    await expect(quick).toBeChecked()
    await expect(quick).toHaveAccessibleName("Thumbs up, 1")
    await expect(quick).toBeFocused()
    expect(await computed(pills, "border-top-style")).toBe("solid")

    await callReactions(first, "set", "heart", {
      checked: false,
      label: "Heart, 1",
      text: "❤️ 1",
    })
    await expect(pills).toHaveText(["👍 1", "❤️ 1"])

    await callReactions(first, "delete", "+1")
    await expect(pills).toHaveText(["👍", "❤️ 1"])
    await expect(pills.first()).toHaveClass(/ui-suggested/)
    await expect(quick).not.toBeChecked()
    await expect(quick).toHaveAccessibleName("Thumbs up")
    await expect(quick).toBeFocused()
    expect(await computed(pills.first(), "border-top-style")).toBe("dashed")

    const heart = first.getByRole("checkbox", { name: "Heart, 1" })
    await heart.focus()
    await callReactions(first, "delete", "heart")
    await expect(pills).toHaveCount(1)
    await expect(quick).toBeFocused()

    await callReactions(second, "delete", "tada")
    await callReactions(second, "delete", "+1")
    const last = second.locator(".ui-toggle-button")
    await expect(last).toHaveText("👍")
    await expect(last).toHaveClass(/ui-suggested/)
    await second.evaluate((element) =>
      element.querySelector(".ui-toggle-button")?.remove(),
    )
    await callReactions(second, "set", "eyes", {
      label: "Eyes, 1",
      text: "👀 1",
    })
    await callReactions(second, "set", "+1", {
      label: "Thumbs up, 1",
      text: "👍 1",
    })
    await expect(last).toHaveText(["👍 1", "👀 1"])
  },
  ["html"],
)

interaction(
  "message",
  "Direct",
  "a direct chat shows no names or avatars, and keeps each name for screen readers",
  async ({ root }) => {
    for (const avatar of await root.locator(".ui-message > .ui-avatar").all()) {
      await expect(avatar).toBeHidden()
    }
    const headers = root.locator(".ui-message > .ui-content > .ui-header")
    await expect(headers).toHaveText(["Ellen", "Ellen", "You", "Ellen"])
    for (const header of await headers.all()) {
      expect(await computed(header, "clip-path")).toBe("inset(50%)")
      expect(await computed(header, "display")).not.toBe("none")
      expect(
        await header.evaluate((element) =>
          element.closest('[aria-hidden="true"]'),
        ),
      ).toBeNull()
    }
  },
)

interaction(
  "table",
  "StickyHeader",
  "the sticky header stays while the body scrolls",
  async ({ root }) => {
    const region = root.locator('[role="region"]')
    const header = region.locator("th").first()
    const cell = region.locator("td").first()

    await region.evaluate((element) => {
      element.scrollTop = element.scrollHeight
    })
    await expect
      .poll(() => region.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0)
    const [regionBox, headerBox, cellBox] = await Promise.all([
      region.boundingBox(),
      header.boundingBox(),
      cell.boundingBox(),
    ])
    expect(Math.abs((headerBox?.y ?? 0) - (regionBox?.y ?? 0))).toBeLessThan(2)
    expect(cellBox?.y).toBeLessThan(regionBox?.y ?? 0)
  },
)

interaction(
  "text-field",
  "Autosuggest",
  "autosuggest lists its options",
  async ({ root }) => {
    const input = root.locator("input[list]").first()

    expect(
      await input.evaluate((element: HTMLInputElement) =>
        [...(element.list?.options ?? [])].map((option) => option.value),
      ),
    ).toEqual(["Adam Groove", "Kinga Headstock", "Mohini Hertz"])
  },
)

interaction(
  "number-field",
  "Basics",
  "number field steps with its buttons and stops at the limits",
  async ({ root }) => {
    const input = root.getByRole("spinbutton", { name: "Quantity" })
    const decrease = root.getByRole("button", { name: "Decrease" })
    const increase = root.getByRole("button", { name: "Increase" })

    await expect(input).toHaveValue("1")
    await expect(decrease).toHaveAttribute("aria-disabled", "true")
    await increase.click()
    await increase.click()
    await expect(input).toHaveValue("3")
    await expect(decrease).not.toHaveAttribute("aria-disabled")
    await decrease.click()
    await expect(input).toHaveValue("2")

    await input.fill("10")
    await expect(increase).toHaveAttribute("aria-disabled", "true")
    await increase.click({ force: true })
    await expect(input).toHaveValue("10")
  },
)

interaction(
  "number-field",
  "Validation",
  "number field end text describes the input",
  async ({ root }) => {
    await expect(
      root.getByRole("spinbutton", { name: "Quantity" }),
    ).toHaveAccessibleDescription("Only 4 left in stock.")
  },
)

interaction(
  "number-field",
  "Basics",
  "number field repeats while a button is held",
  async ({ page, root }) => {
    const input = root.getByRole("spinbutton", { name: "Quantity" })
    const increase = root.getByRole("button", { name: "Increase" })

    await expect(increase).toBeVisible()
    await increase.hover()
    await page.mouse.down()
    await expect
      .poll(() => input.inputValue().then(Number))
      .toBeGreaterThanOrEqual(4)
    await page.mouse.up()
    const held = Number(await input.inputValue())
    await page.waitForTimeout(300)
    await expect(input).toHaveValue(String(held))
  },
)

interaction(
  "table",
  "Sortable",
  "a sortable header under spanning headers sorts by its own column",
  async ({ root }) => {
    await root.locator("table").evaluate((table: HTMLTableElement) => {
      const [head] = table.tHead?.rows ?? []
      head?.insertAdjacentHTML(
        "beforebegin",
        '<tr><th rowspan="2">Row</th><th colspan="3">Planets</th></tr>',
      )
      for (const [index, row] of [
        ...(table.tBodies[0]?.rows ?? []),
      ].entries()) {
        row.insertAdjacentHTML("afterbegin", `<td>${index + 1}</td>`)
      }
    })
    const planet = root.locator("tbody tr").first().locator("td").nth(1)

    await root.getByRole("button", { name: "Moons" }).click()
    await expect(planet).toHaveText("Mercury")
    await root.getByRole("button", { name: "Moons" }).click()
    await expect(planet).toHaveText("Saturn")
  },
  ["html"],
)

interaction(
  "table",
  "Sortable",
  "sortable headers sort the rows and move aria-sort",
  async ({ root }) => {
    const header = (name: string) =>
      root.getByRole("columnheader", { name, exact: true })
    const first = root.locator("tbody tr").first().locator("td").first()

    await expect(header("Planet")).toHaveAttribute("aria-sort", "ascending")
    await expect(first).toHaveText("Earth")

    await root.getByRole("button", { name: "Moons" }).click()
    await expect(header("Moons")).toHaveAttribute("aria-sort", "ascending")
    await expect(header("Planet")).not.toHaveAttribute("aria-sort")
    await expect(first).toHaveText("Mercury")

    await root.getByRole("button", { name: "Moons" }).click()
    await expect(header("Moons")).toHaveAttribute("aria-sort", "descending")
    await expect(first).toHaveText("Saturn")

    await root.getByRole("button", { name: "Diameter" }).press("Enter")
    await expect(header("Diameter")).toHaveAttribute("aria-sort", "ascending")
    await expect(first).toHaveText("Mercury")
    await expect(root.getByRole("status")).toHaveText(
      "Diameter, sorted ascending",
    )
  },
)

interaction(
  "table",
  "Sortable",
  "in a browser with element-scoped view transitions, a sort slides the rows, unless --ui-motion is 0 or the table has more than 100 rows",
  async ({ page, root }) => {
    await needs(
      page,
      "element-scoped view transitions",
      () => "startViewTransition" in Element.prototype,
    )
    const table = root.locator("opui-sortable-table")
    const first = root.locator("tbody tr").first().locator("td").first()
    const slides = (name: string) =>
      table.evaluate((element, name) => {
        const started = new Promise<boolean>((resolve) =>
          element.addEventListener(
            "click",
            () => resolve(Reflect.get(element, "activeViewTransition") != null),
            { once: true },
          ),
        )
        ;[...element.querySelectorAll<HTMLElement>("th button")]
          .find((button) => button.textContent?.trim() === name)
          ?.click()
        return started
      }, name)
    const settled = () =>
      expect
        .poll(() =>
          table.evaluate(
            (element) => Reflect.get(element, "activeViewTransition") == null,
          ),
        )
        .toBe(true)

    expect(await slides("Moons")).toBe(true)
    await expect(first).toHaveText("Mercury")
    await settled()

    await table.evaluate((element) =>
      (element as HTMLElement).style.setProperty("--ui-motion", "0"),
    )
    expect(await slides("Moons")).toBe(false)
    await expect(first).toHaveText("Saturn")

    await table.evaluate((element) => {
      ;(element as HTMLElement).style.removeProperty("--ui-motion")
      const body = element.querySelector("tbody")!
      const [row] = body.rows
      for (let index = body.rows.length; index <= 100; index++) {
        body.append(row!.cloneNode(true))
      }
    })
    expect(await slides("Diameter")).toBe(false)
  },
)

interaction(
  "table",
  "Sortable",
  "a sort listener that calls preventDefault keeps the rows and still moves aria-sort",
  async ({ root }) => {
    const planets = root.locator("tbody tr td:first-child")
    const order = await planets.allTextContents()
    await root
      .locator("opui-sortable-table")
      .evaluate((table) =>
        table.addEventListener("sort", (event) => event.preventDefault()),
      )

    await root.getByRole("button", { name: "Moons" }).click()
    await expect(
      root.getByRole("columnheader", { name: "Moons", exact: true }),
    ).toHaveAttribute("aria-sort", "ascending")
    await expect(
      root.getByRole("columnheader", { name: "Planet", exact: true }),
    ).not.toHaveAttribute("aria-sort")
    await expect(root.getByRole("status")).toHaveText("Moons, sorted ascending")
    await expect(planets).toHaveText(order)
  },
)

interaction(
  "table",
  "Sortable",
  "without reorder, a sort keeps the rows where they are and still moves aria-sort and announces it",
  async ({ root }) => {
    const planets = root.locator("tbody tr td:first-child")
    const order = await planets.allTextContents()
    await root
      .locator("opui-sortable-table")
      .evaluate((table) => table.removeAttribute("reorder"))

    await root.getByRole("button", { name: "Moons" }).click()
    await expect(
      root.getByRole("columnheader", { name: "Moons", exact: true }),
    ).toHaveAttribute("aria-sort", "ascending")
    await expect(
      root.getByRole("columnheader", { name: "Planet", exact: true }),
    ).not.toHaveAttribute("aria-sort")
    await expect(root.getByRole("status")).toHaveText("Moons, sorted ascending")
    await expect(planets).toHaveText(order)
  },
)

interaction(
  "table",
  "Sortable",
  "a sortable table announces ascending-label and descending-label with the column in place of {column}",
  async ({ root }) => {
    await root.locator("opui-sortable-table").evaluate((table) => {
      table.setAttribute("ascending-label", "Sorterat stigande efter {column}")
      table.setAttribute("descending-label", "Sorterat fallande efter {column}")
    })

    await root.getByRole("button", { name: "Moons" }).click()
    await expect(root.getByRole("status")).toHaveText(
      "Sorterat stigande efter Moons",
    )
    await root.getByRole("button", { name: "Moons" }).click()
    await expect(root.getByRole("status")).toHaveText(
      "Sorterat fallande efter Moons",
    )
  },
)

interaction(
  "table",
  "Sortable",
  "a sortable table sorts text by the language of its nearest lang",
  async ({ root }) => {
    const table = root.locator("opui-sortable-table")
    const planets = root.locator("tbody tr td:first-child")
    await planets
      .filter({ hasText: "Earth" })
      .evaluate((cell) => (cell.textContent = "Östra"))

    await table.evaluate((element) => element.setAttribute("lang", "en"))
    await root.getByRole("button", { name: "Planet" }).click()
    await root.getByRole("button", { name: "Planet" }).click()
    await expect(planets.nth(4)).toHaveText("Östra")

    await table.evaluate((element) => element.setAttribute("lang", "sv"))
    await root.getByRole("button", { name: "Planet" }).click()
    await root.getByRole("button", { name: "Planet" }).click()
    await expect(planets.last()).toHaveText("Östra")
  },
)

interaction(
  "table",
  "SortableData",
  "a sort listener sorts the data the rows render from, and the header gets aria-sort",
  async ({ root }) => {
    const header = (name: string) =>
      root.getByRole("columnheader", { name, exact: true })
    const names = root.locator("tbody tr td:first-child")
    const byGigs = [
      "Adam Groove",
      "Ellen Nut",
      "Mohini Hertz",
      "Josh Rootnote",
      "Scott Humbucker",
      "Kinga Headstock",
    ]

    await expect(root.locator("opui-sortable-table")).not.toHaveAttribute(
      "data-hydrating",
    )
    await expect(header("Name")).toHaveAttribute("aria-sort", "ascending")
    await expect(names).toHaveText(byGigs.toSorted())

    await root.getByRole("button", { name: "Gigs" }).click()
    await expect(header("Gigs")).toHaveAttribute("aria-sort", "ascending")
    await expect(header("Name")).not.toHaveAttribute("aria-sort")
    await expect(names).toHaveText(byGigs)

    await root.getByRole("button", { name: "Gigs" }).click()
    await expect(header("Gigs")).toHaveAttribute("aria-sort", "descending")
    await expect(names).toHaveText(byGigs.toReversed())
    await expect(root.getByRole("status")).toHaveText("Gigs, sorted descending")
  },
)

test("the data-table block selects and sorts its rows together", async ({
  page,
}) => {
  await openFixture(page, "html", "blocks/data-table")
  const all = page.getByRole("checkbox", { name: "Select all members" })
  const rows = page.getByRole("checkbox", { name: /^Select (?!all)/ })
  const firstCustomer = page.locator("tbody tr").first().locator("td").nth(1)

  await expect(all).toHaveJSProperty("indeterminate", true)
  await all.click()
  await expect(rows).toHaveCount(5)
  for (const row of await rows.all()) await expect(row).toBeChecked()

  await page.getByRole("button", { name: "Points" }).click()
  await expect(firstCustomer).toContainText("Scott Humbucker")
  await page.getByRole("button", { name: "Points" }).click()
  await expect(firstCustomer).toContainText("Josh Rootnote")
  await page.getByRole("button", { name: "Joined" }).click()
  await expect(firstCustomer).toContainText("Mohini Hertz")
  for (const row of await rows.all()) await expect(row).toBeChecked()

  await page.getByRole("checkbox", { name: "Select Adam Groove" }).click()
  await expect(all).not.toBeChecked()
  await expect(all).toHaveJSProperty("indeterminate", true)
})

interaction(
  "callout",
  "Dismissible",
  "dismissible callout hides itself and moves focus to the next focusable element, or else the one before",
  async ({ page, root }) => {
    page.on("dialog", (dialog) => dialog.accept())
    const callout = root.locator(".ui-callout")
    const close = callout.getByRole("button", { name: "Dismiss" })
    const before = root.getByRole("button", { name: "Before the callout" })
    const after = root.getByRole("button", { name: "After the callout" })

    await root.evaluate((element) => {
      for (const [label, position] of [
        ["Before the callout", "afterbegin"],
        ["After the callout", "beforeend"],
      ] as const) {
        const button = document.createElement("button")
        button.textContent = label
        button.type = "button"
        element.insertAdjacentElement(position, button)
      }
    })

    await expect(close).toBeVisible()
    await close.press("Enter")
    await expect(callout).toBeHidden()
    await expect(callout).toHaveAttribute("hidden", "")
    await expect(after).toBeFocused()

    await after.evaluate((element) => element.remove())
    await callout.evaluate((element) => element.removeAttribute("hidden"))
    await close.press("Enter")
    await expect(callout).toBeHidden()
    await expect(before).toBeFocused()
  },
)

interaction(
  "callout",
  "Dismissible",
  "dismissible callout stays when a dismiss listener calls preventDefault()",
  async ({ page, root }) => {
    page.on("dialog", (dialog) => dialog.accept())
    const callout = root.locator(".ui-callout")
    const close = callout.getByRole("button", { name: "Dismiss" })

    await expect(close).toBeVisible()
    await page.evaluate(() => {
      const events: string[] = []
      Object.assign(window, { dismissEvents: events })
      document.addEventListener("dismiss", (event) => {
        events.push(
          `${(event.target as Element).localName} ${event.cancelable}`,
        )
        event.preventDefault()
      })
    })
    await close.click()
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            (window as unknown as { dismissEvents: string[] }).dismissEvents,
        ),
      )
      .toEqual(["opui-callout true"])
    await expect(callout).toBeVisible()
    await expect(callout).not.toHaveAttribute("hidden")
  },
)

interaction(
  "callout",
  "Dismissible",
  "dismissible callout runs the example's dismiss handler, whose preventDefault() keeps it",
  async ({ page, root }) => {
    const callout = root.locator(".ui-callout")
    const close = callout.getByRole("button", { name: "Dismiss" })
    const asked: string[] = []
    let confirmed = false
    page.on("dialog", async (dialog) => {
      asked.push(`${dialog.type()}: ${dialog.message()}`)
      await (confirmed ? dialog.accept() : dialog.dismiss())
    })

    await expect(close).toBeVisible()
    await close.click()
    await expect.poll(() => asked).toEqual(["confirm: Hide this message?"])
    await expect(callout).toBeVisible()
    await expect(callout).not.toHaveAttribute("hidden")

    confirmed = true
    await close.click()
    await expect.poll(() => asked).toHaveLength(2)
    await expect(callout).toBeHidden()
    await expect(callout).toHaveAttribute("hidden", "")
  },
)

const stubClipboard = (page: Page) =>
  page.evaluate(() => {
    const copied: string[] = []
    Object.assign(window, { copied })
    navigator.clipboard.writeText = async (text: string) => {
      copied.push(text)
    }
  })

const stubCopyCommand = (page: Page, works: boolean) =>
  page.evaluate((works) => {
    const copied: string[] = []
    Object.assign(window, { copied })
    document.execCommand = (command: string) => {
      const field = document.activeElement as HTMLTextAreaElement
      if (works && command === "copy") {
        copied.push(field.value.slice(field.selectionStart, field.selectionEnd))
      }
      return works
    }
  }, works)

const copiedTexts = (page: Page) =>
  page.evaluate(() => (window as unknown as { copied: string[] }).copied)

interaction(
  "copy",
  "Basics",
  "copy copies the field value and shows and announces it next to the button",
  async ({ page, root }) => {
    const button = root.getByRole("button", { name: "Copy" })
    const label = root.locator(".ui-copy > .ui-floating")

    await expect(button).toBeVisible()
    await stubClipboard(page)
    await button.click()
    await expect
      .poll(() => copiedTexts(page))
      .toEqual(["https://example.com/invite/8f3k2"])
    await expect(label).toBeVisible()
    await expect(label).toHaveText("Copied")
    await expect(root.getByRole("status")).toHaveText("Copied")
    const [labelBox, buttonBox] = await Promise.all([
      label.boundingBox(),
      button.boundingBox(),
    ])
    expect(labelBox!.height).toBeCloseTo(buttonBox!.height, 0)
    expect(labelBox!.y).toBeCloseTo(buttonBox!.y, 0)
    await expect(button).not.toHaveAttribute("data-copied")
    await expect(label).toBeHidden({ timeout: 4000 })
  },
)

interaction(
  "copy",
  "Basics",
  "copy shows a failure until Esc and selects the field when the clipboard is blocked",
  async ({ page, root }) => {
    const button = root.getByRole("button", { name: "Copy" })
    const field = root.getByRole("textbox", { name: "Invite link" })
    const label = root.locator(".ui-copy > .ui-floating")

    await expect(button).toBeVisible()
    await stubCopyCommand(page, false)
    await page.evaluate(() => {
      navigator.clipboard.writeText = () =>
        Promise.reject(new DOMException("Blocked", "NotAllowedError"))
    })
    await button.click()
    await expect(label).toBeVisible()
    await expect(label).toHaveText("Copy failed")
    await expect(root.getByRole("status")).toHaveText("Copy failed")
    await expect(field).toBeFocused()
    await expect
      .poll(() =>
        field.evaluate((input: HTMLInputElement) =>
          input.value.slice(input.selectionStart!, input.selectionEnd!),
        ),
      )
      .toBe("https://example.com/invite/8f3k2")
    await page.keyboard.press("Escape")
    await expect(label).toBeHidden()
  },
)

interaction(
  "copy",
  "Snippet",
  "copy selects the snippet without the failure label when the clipboard is blocked",
  async ({ page, root }) => {
    const button = root.getByRole("button", { name: "Copy" })

    await expect(button).toBeVisible()
    await stubCopyCommand(page, false)
    await page.evaluate(() => {
      navigator.clipboard.writeText = () =>
        Promise.reject(new DOMException("Blocked", "NotAllowedError"))
    })
    await button.click()
    await expect(root.getByRole("status")).toHaveText("Copy failed")
    const selected = await page.evaluate(() => getSelection()!.toString())
    expect(selected).toContain("npm install opui-css")
    expect(selected).not.toContain("Copy failed")
  },
)

interaction(
  "copy",
  "Basics",
  "copy copies with a selection where the page has no Clipboard API",
  async ({ page, root }) => {
    const button = root.getByRole("button", { name: "Copy" })
    const label = root.locator(".ui-copy > .ui-floating")

    await expect(button).toBeVisible()
    await stubCopyCommand(page, true)
    await page.evaluate(() =>
      Object.defineProperty(navigator, "clipboard", { value: undefined }),
    )
    await button.click()
    await expect(label).toHaveText("Copied")
    await expect
      .poll(() => copiedTexts(page))
      .toEqual(["https://example.com/invite/8f3k2"])
  },
)

interaction(
  "copy",
  "Basics",
  "copy copies with a selection when the clipboard never answers",
  async ({ page, root }) => {
    const button = root.getByRole("button", { name: "Copy" })
    const label = root.locator(".ui-copy > .ui-floating")

    await expect(button).toBeVisible()
    await stubCopyCommand(page, true)
    await page.evaluate(() => {
      navigator.clipboard.writeText = () => new Promise(() => {})
    })
    await button.click()
    await expect(label).toHaveText("Copied", { timeout: 5000 })
    await expect
      .poll(() => copiedTexts(page))
      .toEqual(["https://example.com/invite/8f3k2"])
  },
)

interaction(
  "copy",
  "Snippet",
  "copy leaves the button, its tooltip and the ignored prompt out of the copied text",
  async ({ page, root }) => {
    const button = root.getByRole("button", { name: "Copy" })
    const label = root.locator(".ui-copy > .ui-floating")

    await expect(button).toBeVisible()
    await stubClipboard(page)
    await button.click()
    await expect.poll(() => copiedTexts(page)).toEqual(["npm install opui-css"])
    await expect(label).toHaveText("Copied")
  },
)

interaction(
  "copy",
  "Snippet",
  "copy keeps the tooltip closed while the label shows",
  async ({ page, root }) => {
    const button = root.getByRole("button", { name: "Copy" })
    const label = root.locator(".ui-copy > .ui-floating")
    const tooltip = root.locator(".ui-tooltip > .ui-floating")

    await expect(button).toBeVisible()
    await stubClipboard(page)
    await button.click()
    await expect(label).toBeVisible()
    await expect(tooltip).toBeHidden()
    await page.waitForTimeout(1000)
    await expect(label).toBeVisible()
    await expect(tooltip).toBeHidden()
  },
)

interaction(
  "toast",
  "Basics",
  "toast shows from its button and closes with its close button and Esc",
  async ({ page, root }) => {
    const toaster = root.locator("opui-toaster")
    const toasts = toaster.locator("li")

    await page.waitForFunction(() => customElements.get("opui-toaster"))
    await root.getByRole("button", { name: "Save changes" }).click()
    await expect(toasts).toHaveCount(1)
    await expect(toasts.first()).toHaveText("Changes saved")
    await expect(toasts.first()).toHaveClass(/ui-success/)
    await expect(toaster.getByRole("status")).toHaveText("Changes saved")
    await toasts.first().getByRole("button", { name: "Close" }).click()
    await expect(toasts).toHaveCount(0)
    await expect(toaster.locator("ol")).toBeHidden()

    const save = root.getByRole("button", { name: "Save changes" })
    await save.focus()
    await page.keyboard.press("Enter")
    await toasts.first().getByRole("button", { name: "Close" }).focus()
    await page.keyboard.press("Escape")
    await expect(toasts).toHaveCount(0)
    await expect(save).toBeFocused()
  },
)

interaction(
  "toast",
  "Basics",
  "a toast fires dismiss once as it goes, from Close, Esc, a timeout, dismiss() and the limit, and it bubbles to the toaster",
  async ({ page, root }) => {
    const toaster = root.locator("opui-toaster")
    const toasts = toaster.locator("li")
    const show = (message: string, duration?: number) =>
      toaster.evaluate(
        (element: ToasterElement, [message, duration]) =>
          element.show(message, duration === undefined ? {} : { duration }),
        [message, duration] as const,
      )
    const dismissed = () =>
      toaster.evaluate((element) =>
        (element.getAttribute("data-dismissed") ?? "").split(",").slice(1),
      )

    await page.waitForFunction(() => customElements.get("opui-toaster"))
    await toaster.evaluate((element) => {
      element.setAttribute("data-dismissed", "")
      element.addEventListener("dismiss", (event) => {
        const item = event.target as HTMLElement
        element.setAttribute(
          "data-dismissed",
          `${element.getAttribute("data-dismissed")},${item.localName} ${item.textContent}`,
        )
      })
    })

    await show("Closed")
    await toasts.getByRole("button", { name: "Close" }).click()
    await expect(toasts).toHaveCount(0)
    await show("Escaped")
    await toasts.getByRole("button", { name: "Close" }).focus()
    await page.keyboard.press("Escape")
    await expect(toasts).toHaveCount(0)
    await page.mouse.move(0, 0)
    await show("Timed out", 200)
    await expect(toasts).toHaveCount(0, { timeout: 2000 })
    await show("Called")
    await toaster.evaluate((element: ToasterElement) => {
      const item = element.list!.lastElementChild as HTMLLIElement
      void element.dismiss(item)
      void element.dismiss(item)
    })
    await expect(toasts).toHaveCount(0)
    for (const message of ["Oldest", "Second", "Third", "Fourth"]) {
      await show(message)
    }
    await expect(toasts).toHaveCount(3)

    expect(await dismissed()).toEqual([
      "li Closed",
      "li Escaped",
      "li Timed out",
      "li Called",
      "li Oldest",
    ])
  },
)

interaction(
  "toast",
  "Basics",
  "a toast after main sits in the toaster's region, named by its aria-label",
  async ({ page, root }) => {
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    await root
      .locator("opui-toaster")
      .evaluate((toaster) => document.body.append(toaster))
    await root.getByRole("button", { name: "Save changes" }).click()
    await expect(
      page.getByRole("region", { name: "Notifications" }).getByRole("listitem"),
    ).toHaveText("Changes saved")
    const { violations } = await new AxeBuilder({ page })
      .withRules(["region"])
      .analyze()
    expect(axeNodes(violations)).toEqual([])
  },
)

interaction(
  "toast",
  "Severities",
  "a critical toast is announced through the alert region, the others through the status region",
  async ({ page, root }) => {
    const toaster = root.locator("opui-toaster")

    await page.waitForFunction(() => customElements.get("opui-toaster"))
    await root.getByRole("button", { name: "Success" }).click()
    await expect(toaster.getByRole("status")).toHaveText("Changes saved")
    await expect(toaster.getByRole("alert")).toHaveText("")
    await root.getByRole("button", { name: "Critical" }).click()
    await expect(toaster.getByRole("alert")).toHaveText(
      "Couldn't save your changes",
    )
    await expect(toaster.getByRole("status")).toHaveText("Changes saved")
  },
)

interaction(
  "toast",
  "Script",
  "toast() shows a toast with its severity icon",
  async ({ page, root }) => {
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    await root.getByRole("button", { name: "Save changes" }).click()
    const toast = page.locator("opui-toaster li").first()
    await expect(toast).toHaveText("Changes saved")
    await expect(toast).toHaveClass(/ui-success/)
    await expect(toast.locator(':scope > svg[aria-hidden="true"]')).toHaveCount(
      1,
    )
    await expect(toast.getByRole("img")).toHaveCount(0)
  },
)

interaction(
  "toast",
  "Action",
  "an action runs, dismisses its toast, and preventDefault keeps it",
  async ({ page, root }) => {
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    const toasts = page.locator("opui-toaster li:not([inert])")
    await root.getByRole("button", { name: "Archive" }).click()
    const archived = toasts.filter({ hasText: "Conversation archived" })
    await expect(archived).toHaveCount(1)
    await expect(archived.getByRole("button")).toHaveText(["Undo", ""])
    await expect(archived.getByRole("button").last()).toHaveAccessibleName(
      "Close",
    )
    await archived.getByRole("button", { name: "Undo" }).click()
    await expect(archived).toHaveCount(0)
    await expect(
      toasts.filter({ hasText: "Conversation restored" }),
    ).toHaveCount(1)

    const kept = await page.evaluate(async () => {
      const toaster = document.querySelector<
        HTMLElement & {
          show: (
            message: string,
            options: {
              action: { label: string; onClick: (event: MouseEvent) => void }
            },
          ) => HTMLLIElement | null
        }
      >("opui-toaster")!
      let ran = 0
      const item = toaster.show("Kept", {
        action: {
          label: "Stay",
          onClick: (event) => {
            ran++
            event.preventDefault()
          },
        },
      })
      item?.querySelector<HTMLButtonElement>("button")?.click()
      await new Promise((resolve) => setTimeout(resolve, 50))
      return { open: !!item?.isConnected && !item.inert, ran }
    })
    expect(kept).toEqual({ open: true, ran: 1 })
  },
)

interaction(
  "toast",
  "Position",
  "side and align move the toasts",
  async ({ page, root }) => {
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    const { height, width } = page.viewportSize()!
    const names = [
      "Top start",
      "Top center",
      "Top end",
      "Bottom start",
      "Bottom center",
      "Bottom end",
    ]
    for (const [index, name] of names.entries()) {
      await root.getByRole("button", { name }).click()
      const list = root.locator(`#toast-position-${index + 1} ol`)
      await expect(list).toBeVisible()
      const box = (await list.boundingBox())!
      const [side, align] = name.split(" ")
      if (side === "Top") expect(box.y).toBeLessThan(height / 2)
      else expect(box.y).toBeGreaterThan(height / 2)
      const center = box.x + box.width / 2
      if (align === "start") expect(center).toBeLessThan(width / 3)
      else if (align === "end") expect(center).toBeGreaterThan((width * 2) / 3)
      else expect(Math.abs(center - width / 2)).toBeLessThan(2)
    }
  },
)

interaction(
  "toast",
  "Limit",
  "past its limit, a toaster dismisses the oldest toast",
  async ({ page, root }) => {
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    const button = root.getByRole("button", { name: "Add to cart" })
    for (let click = 0; click < 3; click++) await button.click()
    await expect(root.locator("opui-toaster li:not([inert])")).toHaveCount(1)
    await expect(root.locator("opui-toaster li")).toHaveCount(1)
  },
)

interaction(
  "toast",
  "Basics",
  "a toaster shows at most three toasts by default",
  async ({ page, root }) => {
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    const button = root.getByRole("button", { name: "Save changes" })
    for (let click = 0; click < 5; click++) await button.click()
    await expect(root.locator("opui-toaster li")).toHaveCount(3)
  },
)

interaction(
  "toast",
  "Dialog",
  "a toaster inside a modal dialog announces its toast and its close button works",
  async ({ page, root }) => {
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    await root.getByRole("button", { name: "Edit profile" }).click()
    const dialog = root.getByRole("dialog", { name: "Profile" })
    await expect(dialog).toBeVisible()
    await dialog.getByRole("button", { name: "Save" }).click()
    const toaster = dialog.locator("opui-toaster")
    await expect(toaster.locator("li")).toHaveText("Profile saved")
    await expect(toaster.getByRole("status")).toHaveText("Profile saved")
    await toaster.locator("li").getByRole("button", { name: "Close" }).click()
    await expect(toaster.locator("li")).toHaveCount(0)
    await expect(dialog).toBeVisible()
  },
)

interaction(
  "toast",
  "Dialog",
  "a toast left in a closed dialog moves to the page's toaster with its time and its dismiss event",
  async ({ page, root }) => {
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    await root.getByRole("button", { name: "Edit profile" }).click()
    const dialog = root.locator("dialog")
    await expect(dialog).toBeVisible()
    const inside = dialog.locator("opui-toaster")
    await inside.evaluate((element) => {
      const copy = element.cloneNode(true) as ToasterElement
      copy.id = "toast-page"
      document.body.prepend(copy)
    })
    const outside = page.locator("#toast-page")
    const showAndClose = (duration: number, severity?: "critical") =>
      inside.evaluate(
        (element: ToasterElement, options) => {
          const toast = element.show("Saved", options)!
          toast.addEventListener("dismiss", () => {
            document.body.dataset.dismissed = "true"
          })
          element.closest("dialog")!.close()
        },
        { duration, severity },
      )

    await showAndClose(1000, "critical")
    await expect(outside.getByRole("listitem")).toHaveText("Saved")
    await expect(outside.getByRole("alert")).toHaveText("Saved")
    await expect(inside.locator("li, p")).toHaveCount(0)
    await expect(outside.locator("li")).toHaveCount(0, { timeout: 3000 })
    await expect(page.locator("body")).toHaveAttribute("data-dismissed", "true")

    await dialog.evaluate((element: HTMLDialogElement) => element.showModal())
    await showAndClose(Infinity)
    await expect(outside.getByRole("listitem")).toHaveText("Saved")
    await inside.evaluate((element: ToasterElement) =>
      element.dismiss(document.querySelector<HTMLLIElement>("#toast-page li")!),
    )
    await expect(outside.locator("li")).toHaveCount(0)

    await dialog.evaluate((element: HTMLDialogElement) => {
      element.showModal()
      element
        .querySelector<ToasterElement>("opui-toaster")!
        .show("Kept", { duration: Infinity })
      element.close()
      element.showModal()
    })
    await settle(inside.locator("li"))
    await expect(inside.getByRole("listitem")).toHaveText("Kept")
    await expect(outside.locator("li")).toHaveCount(0)
  },
)

interaction(
  "toast",
  "Script",
  "toast() skips a toaster in a closed dialog",
  async ({ page, root }) => {
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    await page.evaluate(() => {
      const toaster = document.querySelector("opui-toaster")!
      const dialog = document.createElement("dialog")
      const copy = toaster.cloneNode(true) as ToasterElement
      copy.id = "toast-closed"
      dialog.append(copy)
      document.body.prepend(dialog)
    })
    await root.getByRole("button").first().click()
    await expect(page.locator("opui-toaster li").first()).toBeVisible()
    await expect(page.locator("#toast-closed li")).toHaveCount(0)
  },
)

interaction(
  "toast",
  "Dialog",
  "a toaster outside the open modal dialog warns",
  async ({ page, root }) => {
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    const warnings: string[] = []
    page.on("console", (message) => {
      if (message.type() === "warning") warnings.push(message.text())
    })
    await root.getByRole("button", { name: "Edit profile" }).click()
    await expect(root.getByRole("dialog", { name: "Profile" })).toBeVisible()
    await page.evaluate(() => {
      const outside = [...document.querySelectorAll("opui-toaster")].find(
        (toaster) => !toaster.closest("dialog"),
      ) as HTMLElement & { show: (message: string) => void }
      outside.show("Changes saved")
    })
    await expect
      .poll(() => warnings.join("\n"))
      .toContain("a modal dialog is open, so this toast is inert")
  },
)

interaction(
  "toast",
  "Severities",
  "a toast without a severity has no icon",
  async ({ page, root }) => {
    await page.waitForFunction(() => customElements.get("opui-toaster"))
    await root.getByRole("button", { name: "Default" }).click()
    const toast = root.locator("opui-toaster li").first()
    await expect(toast).toHaveText("Draft saved")
    await expect(toast.locator(":scope > svg")).toHaveCount(0)
  },
)

interaction(
  "toast",
  "Basics",
  "toast dismisses itself and waits while hovered",
  async ({ page, root }) => {
    const toaster = root.locator("opui-toaster")
    const toasts = toaster.locator("li")

    await page.waitForFunction(() => customElements.get("opui-toaster"))
    await toaster.evaluate(
      (
        element: HTMLElement & {
          show: (message: string, options?: object) => void
        },
      ) => element.show("Gone soon", { duration: 300 }),
    )
    await expect(toasts).toHaveCount(1)
    await expect(toasts).toHaveCount(0, { timeout: 2000 })

    await toaster.evaluate(
      (
        element: HTMLElement & {
          show: (message: string, options?: object) => void
        },
      ) => element.show("Stays while hovered", { duration: 600 }),
    )
    await toasts.first().hover()
    await page.waitForTimeout(1000)
    await expect(toasts).toHaveCount(1)
    await page.mouse.move(0, 0)
    await expect(toasts).toHaveCount(0, { timeout: 2000 })
  },
)

interaction(
  "toast",
  "Basics",
  "a toast with an infinite duration stays, and a duration of 0 dismisses it at once",
  async ({ page, root }) => {
    const toaster = root.locator("opui-toaster")
    const toasts = toaster.locator("li")
    const show = (message: string, options?: object) =>
      toaster.evaluate(
        (
          element: HTMLElement & {
            show: (message: string, options?: object) => void
          },
          [text, given],
        ) => element.show(text, given),
        [message, options] as const,
      )

    await page.waitForFunction(() => customElements.get("opui-toaster"))
    await toaster.evaluate((element) =>
      element.setAttribute("duration", "Infinity"),
    )
    await show("Stays until it's closed")
    await page.waitForTimeout(700)
    await expect(toasts).toHaveCount(1)
    await toasts.getByRole("button").click()
    await expect(toasts).toHaveCount(0, { timeout: 2000 })

    await page.mouse.move(0, 0)
    await toaster.evaluate((element) => element.setAttribute("duration", "0"))
    await show("Gone at once")
    await expect(toasts).toHaveCount(0, { timeout: 2000 })
  },
  ["html"],
)

interaction(
  "text-field",
  "PasswordToggle",
  "password toggle shows and hides the password",
  async ({ root }) => {
    const input = root.getByLabel("Password", { exact: true })
    const toggle = root.getByRole("button", { name: "Show password" }).first()

    await expect(input).toHaveAttribute("type", "password")
    await expect(input).toHaveAccessibleName("Password")
    await toggle.click()
    await expect(input).toHaveAttribute("type", "text")
    await expect(toggle).toHaveAttribute("aria-pressed", "true")
    await expect(toggle).toBeFocused()
    await toggle.click()
    await expect(input).toHaveAttribute("type", "password")
    await expect(toggle).toHaveAttribute("aria-pressed", "false")
    await expect(
      root.getByLabel("New password", { exact: true }),
    ).toHaveAccessibleDescription("At least 12 characters.")
  },
)

interaction(
  "textarea",
  "CharacterCount",
  "the character count announces in the language of its field",
  async ({ page, root }) => {
    await root
      .locator(".ui-field")
      .evaluate((field) => field.setAttribute("lang", "sv"))
    await root
      .locator("opui-character-count")
      .evaluate((count) => count.setAttribute("label", "Tecken kvar: {count}"))
    await root.locator("textarea").fill("b".repeat(150))
    const announcer = page.locator("[data-opui-announcer]")
    await expect(announcer).toHaveText("Tecken kvar: 10")
    await expect(announcer).toHaveAttribute("lang", "sv")
  },
)

interaction(
  "textarea",
  "CharacterCount",
  "the character count announces in the language set on its input",
  async ({ page, root }) => {
    await root
      .locator("textarea")
      .evaluate((textarea) => textarea.setAttribute("lang", "sv"))
    await root
      .locator("opui-character-count")
      .evaluate((count) => count.setAttribute("label", "Tecken kvar: {count}"))
    await root.locator("textarea").fill("b".repeat(150))
    const announcer = page.locator("[data-opui-announcer]")
    await expect(announcer).toHaveText("Tecken kvar: 10")
    await expect(announcer).toHaveAttribute("lang", "sv")
  },
)

interaction(
  "field",
  "Validation",
  "a labelled field is named by its label and described by its end text",
  async ({ root }) => {
    const input = root.getByRole("textbox", { name: "Username", exact: true })

    await expect(input).toHaveAccessibleDescription(
      "Whoops, this username is taken. Try another one.",
    )
  },
)

interaction(
  "field",
  "Affix",
  "the label alone names a field, and its affixes describe it",
  async ({ root }) => {
    await expect(
      root.getByRole("textbox", { name: "Amount", exact: true }),
    ).toHaveAccessibleDescription("€ EUR")
    await expect(
      root.getByRole("textbox", { name: "Weight", exact: true }),
    ).toHaveAccessibleDescription("kg")
  },
)

interaction(
  "textarea",
  "AffixButton",
  "a button in an affix stays out of the field's name",
  async ({ root }) => {
    await expect(
      root.getByRole("textbox", { name: "Message", exact: true }),
    ).toHaveCount(1)
    await expect(root.getByRole("button", { name: "Send" })).toBeVisible()
  },
)

interaction(
  "textarea",
  "Rows",
  "textarea starts at the lines in rows and grows with its text",
  async ({ page, root }) => {
    await needs(
      page,
      "typed attr() and field-sizing",
      () =>
        CSS.supports(
          "min-block-size",
          "calc(attr(rows type(<number>), 3) * 1lh)",
        ) && CSS.supports("field-sizing", "content"),
    )
    const lines = (name: string) =>
      root.getByRole("textbox", { name }).evaluate((element) => {
        const style = getComputedStyle(element)
        const padding =
          parseFloat(style.paddingBlockStart) +
          parseFloat(style.paddingBlockEnd) +
          parseFloat(style.borderBlockStartWidth) +
          parseFloat(style.borderBlockEndWidth)
        return Math.round(
          (element.getBoundingClientRect().height - padding) /
            parseFloat(style.lineHeight),
        )
      })

    expect(await lines("Reply")).toBe(1)
    expect(await lines("Review")).toBe(6)

    await root
      .getByRole("textbox", { name: "Reply" })
      .fill("One\nTwo\nThree\nFour")
    await expect.poll(() => lines("Reply")).toBe(4)
  },
)

interaction(
  "textarea",
  "CharacterCount",
  "textarea character count follows the text and announces near the limit",
  async ({ page, root }) => {
    const textarea = root.locator("textarea")
    const count = root.locator("opui-character-count")

    await expect(count).toHaveText("0/160")
    await textarea.fill("a".repeat(100))
    await expect(count).toHaveText("100/160")
    await page.waitForTimeout(1000)
    await expect(page.locator("[data-opui-announcer]")).toHaveText("")
    await textarea.fill("a".repeat(150))
    await expect(count).toHaveText("150/160")
    await expect(page.locator("[data-opui-announcer]")).toHaveText(
      "10 characters to go",
    )
  },
)

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
)
const photo = (name: string) => ({ buffer: PNG, mimeType: "image/png", name })

const fileNames = (input: Locator) =>
  input.evaluate((element: HTMLInputElement) =>
    [...(element.files ?? [])].map((file) => file.name),
  )

const centerOf = async (locator: Locator) => {
  const box = await locator.boundingBox()
  if (!box) throw new Error("no box")
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

const countEvents = (root: Locator, type: string) =>
  root.locator("opui-file-upload").evaluate((element, type) => {
    element.setAttribute(`data-${type}-count`, "0")
    element.addEventListener(type, () => {
      const name = `data-${type}-count`
      element.setAttribute(name, String(Number(element.getAttribute(name)) + 1))
    })
  }, type)

const dragFiles = (root: Locator, type: string, kind: "files" | "text") =>
  root.locator("opui-file-upload").evaluate(
    (element, [type, kind]) => {
      const dataTransfer = new DataTransfer()
      if (kind === "files") {
        dataTransfer.items.add(
          new File(["photo"], "dropped.png", { type: "image/png" }),
        )
        dataTransfer.items.add(
          new File(["notes"], "notes.txt", { type: "text/plain" }),
        )
      } else {
        dataTransfer.setData("text/plain", "dragged text")
      }
      element.dispatchEvent(
        new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }),
      )
      return element.matches(":state(drag-over)")
    },
    [type, kind] as const,
  )

interaction(
  "file-upload",
  "Controlled",
  "file upload fires select once per pick, with only the accepted files, and says why it left a file out",
  async ({ root }) => {
    const input = root.getByLabel("Choose photos", { exact: true })
    const element = root.locator("opui-file-upload")
    const rows = root.locator(".ui-list > li")

    await expect(input).toHaveAccessibleDescription(
      "Or drop them here. Nothing leaves your browser.",
    )
    await countEvents(root, "add")
    await input.setInputFiles([
      photo("kinga.png"),
      { buffer: Buffer.from("notes"), mimeType: "text/plain", name: "a.txt" },
      photo("adam.png"),
    ])
    await expect(rows).toHaveCount(2)
    await expect(rows.nth(0)).toContainText("kinga.png")
    await expect(rows.nth(1)).toContainText("adam.png")
    await expect(element).toHaveAttribute("data-add-count", "1")
    await expect(root.getByRole("status")).toHaveText("a.txt isn't a photo.")
    await expect.poll(() => fileNames(input)).toEqual(["kinga.png", "adam.png"])
    await expect(input).toHaveAttribute("name", "photos")

    await input.setInputFiles([photo("kinga.png")])
    await expect(rows).toHaveCount(3)
    await expect(element).toHaveAttribute("data-add-count", "2")
    await expect
      .poll(() => fileNames(input))
      .toEqual(["kinga.png", "adam.png", "kinga.png"])
  },
)

interaction(
  "file-upload",
  "Controlled",
  "file upload removes a file and moves focus to the next remove button, the previous one, then the input",
  async ({ page, root }) => {
    const input = root.getByLabel("Choose photos", { exact: true })
    const element = root.locator("opui-file-upload")
    const rows = root.locator(".ui-list > li")
    const remove = (name: string) =>
      root.getByRole("button", { name: `Remove ${name}` })

    await input.setInputFiles([
      photo("kinga.png"),
      photo("adam.png"),
      photo("scott.png"),
    ])
    await expect(rows).toHaveCount(3)
    await countEvents(root, "remove")

    await remove("adam.png").focus()
    await page.keyboard.press("Enter")
    await expect(rows).toHaveCount(2)
    await expect(element).toHaveAttribute("data-remove-count", "1")
    await expect(remove("scott.png")).toBeFocused()

    await page.keyboard.press("Enter")
    await expect(rows).toHaveCount(1)
    await expect(remove("kinga.png")).toBeFocused()

    await page.keyboard.press("Enter")
    await expect(rows).toHaveCount(0)
    await expect(element).toHaveAttribute("data-remove-count", "3")
    await expect(input).toBeFocused()
  },
)

interaction(
  "file-upload",
  "Controlled",
  "file upload highlights a drag that carries files and takes the accepted files of a drop",
  async ({ root }) => {
    const element = root.locator("opui-file-upload")
    const field = root.locator(".ui-field-container")
    const rows = root.locator(".ui-list > li")

    await expect(element).toHaveJSProperty("localName", "opui-file-upload")
    await expect(element).not.toHaveAttribute("data-hydrating")
    expect(await dragFiles(root, "dragenter", "text")).toBe(false)
    expect(await computed(field, "border-block-start-style")).toBe("dashed")
    expect(await dragFiles(root, "dragover", "files")).toBe(true)
    expect(await computed(field, "border-block-start-style")).toBe("solid")
    expect(await dragFiles(root, "drop", "files")).toBe(false)
    await expect(rows).toHaveCount(1)
    await expect(rows).toContainText("dropped.png")
  },
)

interaction(
  "file-upload",
  "Disabled",
  "a disabled file upload ignores a drop",
  async ({ root }) => {
    const element = root.locator("opui-file-upload")

    await expect(element).not.toHaveAttribute("data-hydrating")
    await countEvents(root, "add")
    expect(await dragFiles(root, "dragover", "files")).toBe(false)
    expect(await dragFiles(root, "drop", "files")).toBe(false)
    await expect(element).toHaveAttribute("data-add-count", "0")
    await expect(root.getByLabel("Choose photos")).toBeDisabled()
  },
)

interaction(
  "file-upload",
  "Errors",
  "file upload shows a failed file's message in its row and the status in a live region",
  async ({ root }) => {
    await expect(root.getByRole("status")).toHaveText("1 photo didn't upload.")
    await expect(root.getByText("The connection dropped.")).toBeVisible()
    await expect(root.locator(".ui-start > button[popovertarget]")).toBeHidden()
    await expect(root.locator(".ui-label > .ui-button")).toBeVisible()
    const retry = root.getByRole("button", { name: "Retry adam-groove.png" })
    const preview = root.locator("li.ui-state-error > .ui-start")
    await expect(retry).toBeVisible()
    const [button, start] = [await centerOf(retry), await centerOf(preview)]
    expect(Math.abs(button.x - start.x)).toBeLessThan(1)
    expect(Math.abs(button.y - start.y)).toBeLessThan(1)
  },
)

interaction(
  "file-upload",
  "Compact",
  "file upload under 28rem is one row with the add tile first, and a failed file opens its message",
  async ({ page, root }) => {
    const element = root.locator("opui-file-upload")
    const field = root.locator(".ui-field-container")
    const list = root.locator(".ui-list")
    const first = list.locator("li").first()
    const failed = root.getByRole("button", {
      name: "scott-humbucker.png This photo is larger than 10 MB.",
    })
    const message = root.locator(".ui-description[popover]", {
      hasText: "This photo is larger than 10 MB.",
    })
    const box = async (locator: Locator) => {
      const found = await locator.boundingBox()
      if (!found) throw new Error("no box")
      return found
    }

    expect((await box(element)).width).toBeLessThan(448)
    const tile = await box(field)
    const preview = await box(first)
    expect(tile.width).toBe(tile.height)
    expect(preview.width).toBe(tile.width)
    expect(preview.height).toBe(tile.height)
    expect(tile.x + tile.width).toBeLessThanOrEqual(preview.x)
    expect(Math.abs(tile.y - preview.y)).toBeLessThan(1)
    expect(
      await list.evaluate((node) => node.scrollWidth > node.clientWidth),
    ).toBe(true)
    await expect(root.getByLabel("Choose photos", { exact: true })).toHaveCount(
      1,
    )
    expect(
      (await box(root.locator(".ui-label > .ui-button"))).width,
    ).toBeLessThan(16)
    expect(await computed(first.locator("p"), "position")).toBe("absolute")

    const open = () => message.evaluate((node) => node.matches(":popover-open"))

    expect(await open()).toBe(false)
    await failed.scrollIntoViewIfNeeded()
    await failed.click()
    await expect.poll(open).toBe(true)
    await expect(message).toHaveText("This photo is larger than 10 MB.")
    expect((await box(message)).y).toBeGreaterThanOrEqual(
      (await box(failed)).y + (await box(failed)).height,
    )
    await page.keyboard.press("Escape")
    await expect.poll(open).toBe(false)

    const neck = list.locator("li", { hasText: "kinga-neck.png" })
    const retry = root.getByRole("button", { name: "Retry kinga-neck.png" })
    const remove = root.getByRole("button", { name: "Remove kinga-neck.png" })
    await retry.scrollIntoViewIfNeeded()
    const [button, middle] = [await centerOf(retry), await centerOf(neck)]
    expect(Math.abs(button.x - middle.x)).toBeLessThan(1)
    const [retryBox, removeBox, tileBox] = [
      await box(retry),
      await box(remove),
      await box(neck),
    ]
    expect(retryBox.y).toBeGreaterThanOrEqual(
      removeBox.y + removeBox.height + 4,
    )
    expect(retryBox.y + retryBox.height).toBeLessThanOrEqual(
      tileBox.y + tileBox.height - 4,
    )
    await expect(
      root.getByRole("button", {
        name: "kinga-neck.png The connection dropped.",
      }),
    ).toBeVisible()
  },
)

interaction(
  "file-upload",
  "Controlled",
  "file upload retries a failed file from the button on its preview and moves focus to its remove button",
  async ({ page, root }) => {
    const input = root.getByLabel("Choose photos", { exact: true })
    const element = root.locator("opui-file-upload")
    const rows = root.locator(".ui-list > li")
    const retry = root.getByRole("button", { name: "Retry adam.png" })

    await input.setInputFiles([photo("kinga.png"), photo("adam.png")])
    await expect(rows).toHaveCount(2)
    await expect(retry).toBeVisible({ timeout: 10_000 })
    await expect(rows.nth(1)).toHaveClass(/ui-state-error/)
    await expect(root.getByRole("status")).toHaveText("adam.png didn't upload.")
    await expect(
      root.getByRole("button", { name: "Retry kinga.png" }),
    ).toHaveCount(0)
    await expect.poll(() => fileNames(input)).toEqual(["kinga.png", "adam.png"])

    await element.evaluate((node) => {
      node.addEventListener("retry", (event) => {
        node.setAttribute(
          "data-retried",
          (event as CustomEvent<{ file?: File }>).detail.file?.name ?? "",
        )
      })
    })
    await retry.focus()
    await page.keyboard.press("Enter")
    await expect(element).toHaveAttribute("data-retried", "adam.png")
    await expect(retry).toHaveCount(0)
    await expect(rows.nth(1)).not.toHaveClass(/ui-state-error/)
    await expect(
      root.getByRole("button", { name: "Remove adam.png" }),
    ).toBeFocused()
    await expect(root.getByRole("status")).toHaveText("adam.png is uploaded.", {
      timeout: 10_000,
    })
  },
)
