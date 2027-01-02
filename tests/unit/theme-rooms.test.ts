import { expect, test } from "vitest"
import { BUILDER_ICONS } from "../../src/utils/builder-icons"
import { GROUPS } from "../../src/utils/theme-builder-controls"
import { ROOMS } from "../../src/utils/theme-rooms"

test("the rooms are Start, every group of settings and All tokens", () => {
  expect(ROOMS.map(({ id }) => id)).toEqual([
    "start",
    ...GROUPS.map(({ id }) => id),
    "tokens",
  ])
})

test("every room has an icon and a label that fits the dock", () => {
  for (const { id, short } of ROOMS) {
    expect(BUILDER_ICONS, id).toHaveProperty(id)
    expect(short.length, id).toBeLessThanOrEqual(8)
  }
})
