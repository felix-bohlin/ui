import { expect, test, vi } from "vitest"
import { holdColors } from "../../src/utils/theme-brand"

test("holds each resolved color until it is let go", () => {
  let reads = 0
  const read = vi.fn((colors: string[]) =>
    colors.map((color) => ({
      dark: `${color} ${++reads}`,
      light: `${color} ${reads}`,
    })),
  )
  const { hold, resolve } = holdColors(read)
  expect(resolve(["a"])[0].light).toBe("a 1")
  expect(resolve(["a"])[0].light).toBe("a 2")
  hold(true)
  expect(resolve(["a"])[0].light).toBe("a 3")
  expect(resolve(["b", "a"]).map(({ light }) => light)).toEqual(["b 4", "a 3"])
  expect(read).toHaveBeenLastCalledWith(["b"])
  hold(false)
  expect(resolve(["a"])[0].light).toBe("a 5")
})
