import { expect, test } from "vitest"
import { revealRadius } from "../../src/utils/theme-reveal"

test("the circle reaches the farthest corner from where it starts", () => {
  expect(revealRadius({ x: 0, y: 0 }, 300, 400)).toBe(500)
  expect(revealRadius({ x: 300, y: 400 }, 300, 400)).toBe(500)
  expect(revealRadius({ x: 150, y: 200 }, 300, 400)).toBe(250)
})
