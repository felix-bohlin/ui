import { expect, test } from "vitest"
import { splitOf, viewOf } from "../../src/utils/scene-split"

test("a split near an edge shows one color mode", () => {
  expect(viewOf(0)).toBe("dark")
  expect(viewOf(0.05)).toBe("dark")
  expect(viewOf(0.5)).toBe("both")
  expect(viewOf(0.95)).toBe("light")
  expect(viewOf(1)).toBe("light")
})

test("each view has a split that reads back as that view", () => {
  for (const view of ["both", "dark", "light"] as const) {
    expect(viewOf(splitOf(view))).toBe(view)
  }
  expect(splitOf("both", 0.3)).toBe(0.3)
})
