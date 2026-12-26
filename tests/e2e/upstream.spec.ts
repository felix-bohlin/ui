import { expect, test } from "@playwright/test"
import { instantScrolling } from "./fixtures"

test.describe("upstream page", () => {
  test.beforeEach(async ({ page }) => {
    await instantScrolling(page)
    await page.addInitScript(() => {
      navigator.clipboard.writeText = async (text) => {
        document.documentElement.dataset.copied = text
      }
    })
  })

  test("records a filed report and copies it for an agent", async ({
    page,
  }) => {
    await page.goto("/dev/upstream/")
    const item = page.locator('.upstream-item[data-status="to file"]').first()
    const id = await item.getAttribute("id")
    const source = await item.getAttribute("data-source")
    const [host] = (await item.getAttribute("data-hosts"))!.split(" ")
    const link = item.locator("[data-record-link]")
    const problem = item.locator("[data-link-problem]")

    await item.locator(".review-toggle").click()
    await link.fill("show_bug.cgi?id=1")
    await expect(problem).toHaveText(
      "Paste the whole link, starting with https://.",
    )
    await link.fill(`https://${host}/1`)
    await expect(problem).toBeEmpty()
    await expect(item.locator("[data-record-step]")).toHaveAttribute(
      "data-done",
      "",
    )
    await item.locator("[data-record-note]").fill("Asked for a WPT")
    await expect(item.locator(".upstream-changed")).toBeVisible()
    await expect(
      page.locator(`.upstream-map-sidebar [data-map-key="${id}"]`),
    ).toHaveAttribute("data-stage", "waiting")
    await expect(page.locator("#upstream-progress")).toContainText(
      "1 entry to update in src/upstream/",
    )

    const expected = [
      "src/upstream/ with my reports",
      "",
      "Make each change in its entry and do what each `> ` note asks, then run `pnpm vitest run tests/unit/upstream.test.ts`.",
      "",
      `- \`${id}\` in \`${source}\`: I filed it as https://${host}/1. Put the link first in its \`issues\` with the note "filed: subscribe and wait for a release with the fix", and set its \`status\` to "filed".`,
      "  > Asked for a WPT",
    ].join("\n")
    await page.locator("#upstream-copy").click()
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.copied))
      .toBe(expected)
    await expect(page.locator("#upstream-status")).toHaveText(
      "Copied 1 entry. Paste it to an agent.",
    )

    await page.reload()
    await expect(link).toHaveValue(`https://${host}/1`)
    await expect(item.locator("[data-answer-preview]")).toHaveText(
      `Filed as ${host}/1. Asked for a WPT`,
    )
  })

  test("drops a record once the entry's status changes in the file", async ({
    page,
  }) => {
    await page.goto("/dev/upstream/")
    const id = await page
      .locator('.upstream-item[data-status="to file"]')
      .first()
      .getAttribute("id")
    await page.evaluate(
      (id) =>
        localStorage.setItem(
          "opui-upstream-records",
          JSON.stringify({
            [id!]: { href: "https://example.com/1", status: "to comment on" },
          }),
        ),
      id,
    )
    await page.reload()
    await expect(page.locator(`#${id} [data-record-link]`)).toHaveValue("")
    await expect(page.locator("#upstream-progress")).toContainText(
      "Nothing recorded yet",
    )
    expect(
      await page.evaluate(() => localStorage.getItem("opui-upstream-records")),
    ).toBe("{}")
  })

  test("opens the entry a link points to and filters by status and project", async ({
    page,
  }) => {
    const id = "firefox-self-rtl"
    await page.goto(`/dev/upstream/#${id}`)
    await expect(page.locator(`#${id}-toggle`)).toHaveAttribute(
      "aria-expanded",
      "true",
    )
    await expect(page.locator(`#${id}-toggle`)).toBeInViewport()

    const items = page.locator(".upstream-item")
    const total = await items.count()
    await page.locator("label:has(> input[value=to-file])").click()
    await expect(page).toHaveURL(/status=/)
    for (const status of await page
      .locator(".upstream-item:visible")
      .evaluateAll((list) => list.map((item) => item.dataset.status))) {
      expect(status).not.toBe("to file")
    }

    await page.locator("#upstream-filter-project").selectOption("project-vue")
    await expect(page).toHaveURL(/project=project-vue/)
    await expect(
      page.locator("section[data-project]").filter({ visible: true }),
    ).toHaveCount(1)

    await page.locator("#upstream-search").fill("no bug says this")
    await expect(page.locator("#upstream-empty")).toBeVisible()
    await page.locator("#upstream-show-all").click()
    await expect(page.locator(".upstream-item:visible")).toHaveCount(total)
    await expect(page).not.toHaveURL(/status=|project=/)
  })

  test("moves to the next bug to file with the keyboard", async ({ page }) => {
    await page.goto("/dev/upstream/")
    await page.keyboard.press("n")
    const first = page.locator(".upstream-item[data-open]")
    await expect(first).toHaveCount(1)
    expect(["to comment on", "to file"]).toContain(
      await first.getAttribute("data-status"),
    )
    await page.keyboard.press("l")
    await expect(first.locator("[data-record-link]")).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(first.locator(".review-toggle")).toBeFocused()
    await page.keyboard.press("e")
    await expect(page.locator(".upstream-item[data-open]")).toHaveCount(0)
  })
})
