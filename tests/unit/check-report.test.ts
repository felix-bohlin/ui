import { describe, expect, test } from "vitest"
import { problemLines } from "../../packages/opui/bin/check-report.mjs"

const literal = (token: string, line: number) => ({
  file: "theme.css",
  line,
  message: `${token}: oklch(0.5 0.1 250) is a literal color, so theme.base.css no longer derives it to keep its promise of 4.5:1 against --ui-surface-default`,
  rule: "unmeasured-contrast",
  severity: "warning",
  token,
})

const measured = (token: string, line: number) => ({
  ...literal(token, line),
  message: `${token}: oklch(0.5 0.1 250) measures 3.2:1 against --ui-button-accent in light mode, and it needs 4.5:1`,
})

describe("check report", () => {
  test("explain the same problem once and name the other tokens it goes for", () => {
    const lines = problemLines(
      [literal("--ui-link", 3), literal("--ui-text-subtle", 4)],
      "compact",
    )
    expect(lines).toHaveLength(2)
    expect(lines[0]).toMatch(/^theme\.css:3: warning: --ui-link: /)
    expect(lines[1]).toBe("  The same goes for --ui-text-subtle (line 4)")
  })

  test("write every problem out in the full format", () => {
    const lines = problemLines(
      [literal("--ui-link", 3), literal("--ui-text-subtle", 4)],
      "full",
    )
    expect(lines).toHaveLength(2)
    expect(lines[1]).toMatch(/^theme\.css:4: warning: --ui-text-subtle: /)
  })

  test("keep every measured ratio on its own line", () => {
    const lines = problemLines(
      [measured("--ui-link", 3), measured("--ui-text-subtle", 4)],
      "compact",
    )
    expect(lines).toHaveLength(2)
    expect(lines[1]).toContain("measures 3.2:1")
  })
})
