import { expect, test } from "vitest"
import { snapTray } from "../../src/utils/theme-tray"

const sizes = { closed: 0, full: 500, half: 300 }

test("a slow release snaps to the nearest size", () => {
  expect(snapTray(100, 0, sizes)).toBe("closed")
  expect(snapTray(200, 0.2, sizes)).toBe("half")
  expect(snapTray(390, -0.2, sizes)).toBe("half")
  expect(snapTray(420, 0, sizes)).toBe("full")
})

test("a flick goes to the next size in its direction", () => {
  expect(snapTray(10, 1, sizes)).toBe("half")
  expect(snapTray(310, 1, sizes)).toBe("full")
  expect(snapTray(490, -1, sizes)).toBe("half")
  expect(snapTray(290, -1, sizes)).toBe("closed")
})

test("a flick past the last size stays on it", () => {
  expect(snapTray(500, 1, sizes)).toBe("full")
  expect(snapTray(0, -1, sizes)).toBe("closed")
})
