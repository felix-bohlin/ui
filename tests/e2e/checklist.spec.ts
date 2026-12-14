import { expect, test, type Locator } from "@playwright/test"
import { instantScrolling } from "./fixtures"

const center = (locator: Locator) =>
  locator.evaluate((element) => element.scrollIntoView({ block: "center" }))

test.describe("checklist pages", () => {
  test.beforeEach(async ({ page }) => {
    await instantScrolling(page)
    await page.addInitScript(() => {
      navigator.clipboard.writeText = async (text) => {
        document.documentElement.dataset.copied = text
      }
    })
  })

  test("copies checks, comments and new items for the file", async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await page.goto("/dev/checklist/")
    const item = page.locator(".checks-item:not([data-check-done])").first()
    const line = await item.getAttribute("data-check-line")
    const key = await item.getAttribute("data-check-key")
    const section = item.locator("xpath=ancestor::section[1]")
    const title = await section.getAttribute("data-check-section")

    await center(item)
    await item.locator(".checks-done input").check({ force: true })
    await expect(item.locator(".checks-changed")).toBeVisible()
    await expect(page.locator("#checks-progress")).toContainText(
      "1 change not in the file yet",
    )
    await expect(
      page.locator(`.checks-map-sidebar [data-map-key="${key}"]`),
    ).toHaveAttribute("data-stage", "done")

    await item.locator(".checks-toggle").click()
    await expect(item.locator(".checks-toggle")).toHaveAttribute(
      "aria-expanded",
      "true",
    )
    await item.locator("textarea").fill("Merge the first two")
    await section.locator("[data-add-open]").click()
    await section.locator("[data-check-add] input").fill("Write the notes")
    await section.locator("[data-check-add] button[type=submit]").click()
    await expect(section.locator(".checks-new")).toContainText(
      "Write the notes",
    )

    const expected = [
      "docs/releases/6.0.0-checklist.md with my comments",
      "",
      `## ${title}`,
      "",
      line!.replace("- [ ]", "- [x]"),
      "  > Merge the first two",
      "- [ ] Write the notes",
      "  > New item",
    ].join("\n")

    await page.locator("#checks-review-open").click()
    await expect(page.locator("#checks-review-text")).toHaveText(expected)
    await page.locator("#checks-copy-review").click()
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.copied))
      .toBe(expected)
    await expect(page.locator("#checks-review-status")).toHaveText(
      "Copied 2 changes. Paste them to an agent.",
    )

    await page.reload()
    await expect(item.locator(".checks-done input")).toBeChecked()
    await expect(item.locator("[data-comment-preview]")).toHaveText(
      "Merge the first two",
    )
    await expect(section.locator(".checks-new")).toHaveCount(1)
  })

  test("filters by status and text, and replies in one click", async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await page.goto("/dev/checklist/")
    const items = page.locator(".checks-item")
    const total = await items.count()

    await page.locator("label:has(> input[data-stage-filter=done])").click()
    await expect(page.locator(".checks-item:visible")).not.toHaveCount(total)
    expect(
      await page
        .locator(".checks-item:visible")
        .evaluateAll((list) => list.map((item) => item.dataset.stage)),
    ).not.toContain("done")

    await page.reload()
    await expect(
      page.locator("input[data-stage-filter=done]"),
    ).not.toBeChecked()

    await page.locator("#checks-search").fill("safari")
    for (const text of await page
      .locator(".checks-item:visible")
      .evaluateAll((list) => list.map((item) => item.textContent ?? ""))) {
      expect(text.toLowerCase()).toContain("safari")
    }

    await page.locator("#checks-search").fill("no item says this")
    await expect(page.locator("#checks-empty")).toBeVisible()
    await page.locator("#checks-show-all").click()
    await expect(page.locator(".checks-item:visible")).toHaveCount(total)
    await expect(page).not.toHaveURL(/status=/)

    const item = page.locator(".checks-item:not([data-check-done])").first()
    await center(item)
    await item.locator(".checks-toggle").click()
    const reply = item.locator("[data-quick-reply]").first()
    const text = await reply.getAttribute("data-quick-reply")
    await reply.click()
    await expect(item.locator("textarea")).toHaveValue(text!)
    await expect(reply).toHaveAttribute("aria-pressed", "true")
    await reply.click()
    await expect(item.locator("textarea")).toHaveValue("")
    await expect(reply).toHaveAttribute("aria-pressed", "false")
  })

  test("filters by section and keeps the filters in the URL", async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await page.goto("/dev/checklist/")
    const sections = page.locator("section[data-check-section]")
    const slug = await sections.nth(1).getAttribute("id")

    await page.locator("#checks-filter-section").selectOption(slug!)
    await expect(page).toHaveURL(new RegExp(`section=${slug}`))
    await expect(sections.filter({ visible: true })).toHaveCount(1)
    await expect(sections.nth(1)).toBeVisible()

    await page.locator("input[data-stage-filter=todo]").uncheck({ force: true })
    await expect(page).toHaveURL(/status=/)
    await expect(page).not.toHaveURL(/status=[^&]*todo/)

    await page.goto("/dev/checklist/")
    await expect(page.locator("#checks-filter-section")).toHaveValue("")
    await expect(
      page.locator("input[data-stage-filter=todo]"),
    ).not.toBeChecked()

    await page.goto(`/dev/checklist/?section=${slug}&status=todo,done`)
    await expect(page.locator("#checks-filter-section")).toHaveValue(slug!)
    await expect(
      page.locator("input[data-stage-filter=doing]"),
    ).not.toBeChecked()
    await expect(page.locator("input[data-stage-filter=done]")).toBeChecked()
    for (const stage of await page
      .locator(".checks-item:visible")
      .evaluateAll((list) => list.map((item) => item.dataset.stage))) {
      expect(["done", "todo"]).toContain(stage)
    }
  })

  test("accepts a recommended reply and copies it", async ({ page }) => {
    test.setTimeout(60_000)
    await page.goto("/dev/checklist/")
    const item = page
      .locator(".checks-item[data-check-recommended]:not([data-check-done])")
      .first()
    test.skip((await item.count()) === 0, "no recommended item")
    const recommended = await item.getAttribute("data-check-recommended")
    const line = await item.getAttribute("data-check-line")
    const accept = item.locator("[data-accept]")

    await center(item)
    await accept.click()
    await expect(accept).toHaveAttribute("aria-pressed", "true")
    await expect(item.locator("textarea")).toHaveValue(recommended!)
    await expect(item.locator("[data-comment-preview]")).toHaveText(
      recommended!,
    )
    await expect(page.locator("#checks-status")).toHaveText(
      `Accepted: ${recommended}`,
    )

    await page.locator("#checks-review-open").click()
    await expect(page.locator("#checks-review-text")).toContainText(
      `${line}\n  > ${recommended}`,
    )
    await page
      .locator("#checks-review")
      .getByRole("button", { name: "Close" })
      .click()

    await item.locator(".checks-toggle").focus()
    await page.keyboard.press("a")
    await expect(accept).toHaveAttribute("aria-pressed", "false")
    await expect(item.locator("textarea")).toHaveValue("")
  })

  test("works through the items with the keyboard", async ({ page }) => {
    await page.goto("/dev/checks/")
    const first = page.locator(".checks-item:visible").first()
    const second = page.locator(".checks-item:visible").nth(1)

    await page.keyboard.press("j")
    await expect(first.locator(".checks-toggle")).toBeFocused()
    await page.keyboard.press("j")
    await expect(second.locator(".checks-toggle")).toBeFocused()
    await page.keyboard.press("k")
    await expect(first.locator(".checks-toggle")).toBeFocused()

    const checked = await first.locator(".checks-done input").isChecked()
    await page.keyboard.press("x")
    await expect(first.locator(".checks-done input")).toBeChecked({
      checked: !checked,
    })

    await page.keyboard.press("1")
    await expect(first.locator(".checks-toggle")).toHaveAttribute(
      "aria-expanded",
      "true",
    )
    await expect(first.locator("textarea")).toHaveValue(
      (await first.locator("[data-quick-reply]").first().textContent())!.trim(),
    )

    await page.keyboard.press("c")
    await expect(first.locator("textarea")).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(first.locator(".checks-toggle")).toBeFocused()
    await page.keyboard.press("e")
    await expect(first.locator(".checks-toggle")).toHaveAttribute(
      "aria-expanded",
      "false",
    )

    await page.keyboard.press("n")
    const opened = page.locator(".checks-item[data-open]")
    await expect(opened).toHaveCount(1)
    const next = page.locator(
      `#check-${await opened.getAttribute("data-check-key")}`,
    )
    await expect(next.locator(".checks-toggle")).toBeFocused()
    await expect(next.locator(".checks-done input")).not.toBeChecked()
    await expect(next.locator("textarea")).toHaveValue("")
    await page.locator("#checks-next").click()
    await expect(opened).toHaveCount(1)
    await expect(next).not.toHaveAttribute("data-open")
  })

  test("starts from the file and keeps checks saved as a list", async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await page.goto("/dev/checks/")
    const done = page.locator(".checks-item[data-check-done]")
    test.skip((await done.count()) === 0, "no check is done in the file")
    const open = page.locator(".checks-item:not([data-check-done])").first()
    const key = await open.getAttribute("data-check-key")

    await page.evaluate((key) => {
      localStorage.setItem("opui-checks-done", JSON.stringify([key]))
    }, key)
    await page.reload()

    await expect(open.locator(".checks-done input")).toBeChecked()
    await expect(done.first().locator(".checks-done input")).toBeChecked()

    await center(done.first())
    await done.first().locator(".checks-done input").uncheck({ force: true })
    await page.locator("#checks-review-open").click()
    page.once("dialog", (dialog) => dialog.accept())
    await page.locator("#checks-reset").click()
    await expect(done.first().locator(".checks-done input")).toBeChecked()
    await expect(open.locator(".checks-done input")).not.toBeChecked()
    await expect(page.locator("#checks-review-status")).toHaveText(
      "Checks reset to the file.",
    )
  })

  test("previews the pages a check or checklist item links to", async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/dev/checks/")
    const key = await page
      .locator(
        '.checks-item:has(.checks-preview-pages):has(iframe[data-src*="#"])',
      )
      .first()
      .getAttribute("data-check-key")
    const item = page.locator(`.checks-item[data-check-key="${key}"]`)
    const preview = item.locator(".checks-preview")
    const frame = preview.locator("iframe")
    const pages = await preview
      .locator(".checks-preview-pages input")
      .evaluateAll((inputs) =>
        inputs.map((input) => (input as HTMLInputElement).value),
      )
    const path = (href: string) => href.split("#")[0]!

    await center(item)
    await item.locator(".checks-toggle").click()
    await expect(frame).not.toHaveAttribute("src")
    await preview.locator("summary").click()
    const top = await page.evaluate(() => scrollY)
    await expect(frame).toHaveAttribute("src", path(pages[0]!))
    await expect(frame.contentFrame().locator("h1")).toBeVisible({
      timeout: 20_000,
    })
    await expect
      .poll(
        () =>
          frame
            .contentFrame()
            .locator("html")
            .evaluate(() => scrollY),
        { timeout: 20_000 },
      )
      .toBeGreaterThan(0)
    expect(
      await page.evaluate(() => scrollY),
      "the page stays put while the preview scrolls to its fragment",
    ).toBe(top)

    await preview.locator(".checks-preview-pages label").nth(1).click()
    await expect(frame).toHaveAttribute("src", path(pages[1]!))
    await expect(frame.contentFrame().locator("h1")).toBeVisible({
      timeout: 20_000,
    })
    await expect(preview.locator(".checks-preview-open")).toHaveAttribute(
      "href",
      pages[1]!,
    )

    await preview
      .locator(".checks-preview-widths label")
      .filter({ hasText: "Phone" })
      .click()
    await expect
      .poll(() => frame.evaluate((element) => element.clientWidth))
      .toBeLessThanOrEqual(390)

    await item.locator(".checks-toggle").focus()
    await page.keyboard.press("p")
    await expect(preview).not.toHaveAttribute("open")

    await page.goto("/dev/checklist/")
    await expect(page.locator(".checks-preview").first()).toBeAttached()
    expect(
      await page
        .locator(".checks-preview iframe")
        .evaluateAll((frames) =>
          frames.map((frame) => (frame as HTMLIFrameElement).dataset.src),
        ),
    ).not.toContainEqual(
      expect.stringMatching(/^\/dev\/(checklist|checks|todo)\//),
    )
  })
})
