import { describe, expect, test } from "vitest"
import { EXAMPLE_THEMES, exampleTheme } from "../../src/utils/example-themes"
import { CORNERS, exportCss, type Theme } from "../../src/utils/theme"
import { inlineTokens } from "../../src/utils/theme-art"
import {
  BALANCED_PRIMARY,
  BUILDER_TOKENS,
  CONTROLS,
  MONOCHROME_PRIMARY,
  changeCount,
  controlTokens,
} from "../../src/utils/theme-builder-controls"
import {
  applyControl,
  applyRemix,
  readControls,
  type ControlState,
  type ThemeUpdate,
} from "../../src/utils/theme-control-state"
import { MOODS, moodRemix } from "../../src/utils/theme-remix"
import { BRAND, defaults, resolverFor } from "./theme-resolver"

const resolve = resolverFor()

const theme = (tokens: Theme["tokens"] = {}, preset: string | null = null) => ({
  preset,
  tokens,
})

const updated = (current: Theme, update: ThemeUpdate) => ({
  ...current,
  tokens: Object.fromEntries(
    Object.entries({ ...current.tokens, ...update }).filter(
      (entry): entry is [string, string] => entry[1] !== null,
    ),
  ),
})

const stateOf = <Kind extends ControlState["kind"]>(
  kind: Kind,
  id: string,
  current: Theme,
  resolver = resolve,
  opened?: Set<string>,
) => {
  const state = readControls(current, resolver, opened).controls.get(id)
  if (state?.kind !== kind) throw new Error(`${id} is no ${kind} control`)
  return state as Extract<ControlState, { kind: Kind }>
}

const PRESETS = [null, ...EXAMPLE_THEMES.map(({ name }) => name)]

describe("a control shows what it wrote", () => {
  test.each(PRESETS)("over the preset %s", (preset) => {
    const start = theme({}, preset)
    const problems: string[] = []
    for (const control of CONTROLS) {
      const written = (input: number | string) => {
        const update = applyControl(start, control.id, input, resolve)
        const foreign = Object.keys(update).filter(
          (token) => !controlTokens(control).includes(token),
        )
        if (foreign.length > 0) {
          problems.push(`${control.id} writes ${foreign.join(", ")}`)
        }
        return updated(start, update)
      }
      const inputs =
        control.kind === "corners"
          ? CORNERS.map(({ value }) => value)
          : control.kind === "choice"
            ? control.options.map(({ value }) => value)
            : control.kind === "range"
              ? [control.min, control.max]
              : []
      for (const input of inputs) {
        const next = written(input)
        const scale = Number(
          exampleTheme(preset)?.tokens["--ui-space-scale"] ??
            defaults["--ui-space-scale"],
        )
        const page =
          control.kind === "range" && control.scale === "space"
            ? resolverFor({}, { [control.token]: Number(input) * 16 * scale })
            : resolve
        const state = readControls(next, page).controls.get(control.id)!
        if (!("value" in state) || state.value !== input) {
          problems.push(
            `${control.id} shows ${JSON.stringify(state)}, not ${input}`,
          )
        }
        const back = updated(
          next,
          applyControl(next, control.id, null, resolve),
        )
        if (readControls(back, resolve).controls.get(control.id)!.changed) {
          problems.push(`${control.id} is still changed after a reset`)
        }
      }
    }
    expect(problems).toEqual([])
  })
})

describe("readControls", () => {
  test("has a state for every control, none changed in a theme without tokens", () => {
    for (const preset of PRESETS) {
      const { controls } = readControls(theme({}, preset), resolve)
      expect([...controls.keys()]).toEqual(CONTROLS.map(({ id }) => id))
      expect([...controls.values()].filter(({ changed }) => changed)).toEqual(
        [],
      )
    }
  })

  test("names where a value comes from", () => {
    const changed = theme({ "--ui-radius": "3px" })
    expect(stateOf("corners", "corners", changed)).toMatchObject({
      changed: true,
      origin: "Changed",
      text: "Your value, 3px",
      value: null,
    })
    expect(stateOf("corners", "corners", theme())).toMatchObject({
      changed: false,
      origin: "Default value",
    })
    expect(stateOf("corners", "corners", theme({}, "material")).origin).toBe(
      "Preset value",
    )
  })

  test("matches a radius however it is written", () => {
    expect(
      stateOf("corners", "corners", theme({ "--ui-radius": "0px" })).value,
    ).toBe("0")
  })

  test("spells out a value no option has", () => {
    const one = stateOf(
      "choice",
      "button-weight",
      theme({ "--ui-button-font-weight": "650" }),
    )
    expect(one).toMatchObject({
      custom: "Your value",
      text: "Your value, 650",
      value: null,
    })
    const several = stateOf(
      "choice",
      "tonal",
      theme({ "--ui-primary-tonal": "oklch(0.9 0 0)" }),
    )
    expect(several.text).toMatch(
      /^Your values: .*--ui-primary-tonal: oklch\(0\.9 0 0\)/,
    )
  })
})

describe("the brand color", () => {
  const brandOf = (primary: string, opened?: Set<string>) =>
    stateOf(
      "brand",
      "brand",
      theme({ "--ui-palette-source": BRAND, "--ui-primary-source": primary }),
      resolverFor({
        "--ui-palette-source": BRAND,
        "--ui-primary-source": {
          dark: "oklch(0.8 0.1 30)",
          light: "oklch(0.4 0.1 30)",
        },
      }),
      opened,
    )

  test("is one color while the primary color is the brand or fitted from it", () => {
    for (const primary of [
      BRAND,
      `light-dark(${BRAND}, oklch(0.7 0.19 252))`,
      BALANCED_PRIMARY,
      MONOCHROME_PRIMARY,
    ]) {
      expect(brandOf(primary), primary).toMatchObject({
        dual: false,
        light: BRAND,
        text: BRAND,
      })
    }
  })

  test("is two colors when the primary color is a pair of its own, or its dark field is open", () => {
    const pair = {
      dark: "oklch(0.8 0.1 30)",
      dual: true,
      light: "oklch(0.4 0.1 30)",
      text: "Light oklch(0.4 0.1 30), dark oklch(0.8 0.1 30)",
    }
    expect(
      brandOf("light-dark(oklch(0.4 0.1 30), oklch(0.8 0.1 30))"),
    ).toMatchObject(pair)
    expect(brandOf(BRAND, new Set(["brand"]))).toMatchObject(pair)
  })

  test("writes a primary color fitted to both surfaces, and a dark color as given", () => {
    const pale = "oklch(0.95 0.05 100)"
    const fitted = applyControl(theme(), "brand", pale, resolve)
    expect(fitted["--ui-palette-source"]).toBe(pale)
    expect(fitted["--ui-primary-source"]).toMatch(
      /^light-dark\(oklch\(0\.\d+ 0\.05 100\), oklch\(0\.95 0\.05 100\)\)$/,
    )
    expect(stateOf("brand", "brand", updated(theme(), fitted)).dual).toBe(false)
    expect(
      applyControl(
        theme(),
        "brand",
        { dark: "oklch(0.8 0.1 30)", light: BRAND },
        resolve,
      ),
    ).toEqual({
      "--ui-palette-source": BRAND,
      "--ui-primary-source": `light-dark(${BRAND}, oklch(0.8 0.1 30))`,
    })
  })

  test("leaves a black and white accent in place, also on a reset", () => {
    const accent = theme({ "--ui-primary-source": MONOCHROME_PRIMARY })
    expect(applyControl(accent, "brand", BRAND, resolve)).toEqual({
      "--ui-palette-source": BRAND,
    })
    expect(applyControl(accent, "brand", null, resolve)).toEqual({
      "--ui-palette-source": null,
    })
  })

  test("takes a gray that follows it along", () => {
    const tinted = updated(
      theme(),
      applyControl(theme(), "gray-tint", "brand", resolve),
    )
    expect(tinted.tokens["--ui-gray-hue"]).toBe("252")
    expect(
      applyControl(tinted, "brand", "oklch(0.6 0.1 30)", resolve)[
        "--ui-gray-hue"
      ],
    ).toBe("30")
  })
})

describe("a color", () => {
  test("is two colors when light and dark differ, or its dark field is open", () => {
    const pair = resolverFor({
      "--ui-critical": { dark: "oklch(0.8 0 0)", light: "oklch(0.2 0 0)" },
    })
    expect(stateOf("color", "critical", theme(), pair).dual).toBe(true)
    expect(stateOf("color", "critical", theme()).dual).toBe(false)
    expect(
      stateOf("color", "critical", theme(), resolve, new Set(["critical"]))
        .dual,
    ).toBe(true)
  })

  test("says when the page has no color for it", () => {
    const unset = resolverFor({ "--ui-critical": "" })
    expect(stateOf("color", "critical", theme(), unset)).toMatchObject({
      dark: null,
      light: null,
      text: "not set",
    })
  })

  test("writes one value for both modes, or a pair", () => {
    expect(applyControl(theme(), "critical", BRAND, resolve)).toEqual({
      "--ui-critical": BRAND,
    })
    expect(
      applyControl(
        theme(),
        "critical",
        { dark: "oklch(0.8 0 0)", light: "oklch(0.2 0 0)" },
        resolve,
      ),
    ).toEqual({ "--ui-critical": "light-dark(oklch(0.2 0 0), oklch(0.8 0 0))" })
  })
})

describe("a range", () => {
  test("reads a length in the other unit, and one the page has to compute", () => {
    const padding = (value: string, px?: number) =>
      stateOf(
        "range",
        "field-padding",
        theme({
          "--ui-field-padding-inline": value,
          "--ui-space-scale": "2",
        }),
        resolverFor({}, px ? { "--ui-field-padding-inline": px } : {}),
      )
    expect(padding("8px")).toMatchObject({ text: "0.5rem", value: 0.5 })
    expect(padding("calc(0.75rem * var(--ui-space-scale))", 24)).toMatchObject({
      text: "0.75rem",
      value: 0.75,
    })
    expect(padding("4rem")).toMatchObject({ text: "4rem", value: 1.25 })
  })

  test("keeps its text for a value it writes", () => {
    expect(
      stateOf(
        "range",
        "disabled-opacity",
        theme({ "--ui-state-disabled-opacity": "0.55" }),
      ),
    ).toMatchObject({ text: "55%", value: 0.55 })
  })

  test("names what it follows until it has a value of its own", () => {
    const following = CONTROLS.find(
      (control) => control.kind === "range" && control.follows,
    )
    if (following?.kind !== "range") throw new Error("no range follows")
    const text = (tokens = {}) =>
      stateOf("range", following.id, theme(tokens)).text
    expect(text()).toMatch(new RegExp(`^${following.follows}, `))
    expect(text({ [following.token]: "var(--ui-radius)" })).toMatch(
      new RegExp(`^${following.follows}, `),
    )
    expect(
      text({ [following.token]: `${following.max}${following.unit}` }),
    ).toBe(`${following.max}${following.unit}`)
  })
})

describe("a reset", () => {
  test("of the corners keeps a component radius of its own", () => {
    const update = applyControl(
      theme({
        "--ui-chip-radius": "1rem",
        "--ui-dialog-radius": "var(--ui-radius)",
        "--ui-radius": "1rem",
      }),
      "corners",
      null,
      resolve,
    )
    expect(update).toHaveProperty("--ui-dialog-radius", null)
    expect(update).toHaveProperty("--ui-radius", null)
    expect(update).not.toHaveProperty("--ui-chip-radius")
  })

  test("of a component radius follows corners the theme sets", () => {
    const radius = (tokens: Theme["tokens"], preset?: string) =>
      applyControl(theme(tokens, preset), "dialog-radius", null, resolve)
    const own = { "--ui-dialog-radius": "2rem" }
    expect(radius(own)).toEqual({ "--ui-dialog-radius": null })
    expect(radius({ ...own, "--ui-radius": "1rem" })).toEqual({
      "--ui-dialog-radius": "var(--ui-radius)",
    })
    expect(radius({ ...own, "--ui-radius": "1rem" }, "material")).toEqual({
      "--ui-dialog-radius": null,
    })
  })
})

describe("a preset with a control radius", () => {
  const button = "--ui-button-radius"
  const follow = "var(--ui-radius)"

  test("shows it as the button and field corners, and no change", () => {
    const start = theme({}, "shadcn")
    expect(stateOf("choice", "button-shape", start)).toMatchObject({
      changed: false,
      text: "Preset value, 0.5rem",
      value: null,
    })
    expect(stateOf("range", "field-radius", start)).toMatchObject({
      changed: false,
      text: "0.5rem",
      value: 0.5,
    })
    expect(changeCount(start)).toBe(0)
  })

  test("draws the buttons of its preset card", () => {
    const card = (preset: string | null) =>
      inlineTokens({ [button]: follow }, theme({}, preset)).split("; ")
    expect(card("shadcn")).toContain(`${button}: 0.5rem`)
    expect(card(null)).toContain(`${button}: ${follow}`)
  })

  test("gives way to buttons that follow the corners", () => {
    for (const start of [
      theme({}, "shadcn"),
      theme({ [button]: "var(--ui-radius-round)" }, "shadcn"),
    ]) {
      const update = applyControl(start, "button-shape", "follow", resolve)
      expect(update).toEqual({ [button]: follow })
      const next = updated(start, update)
      expect(stateOf("choice", "button-shape", next)).toMatchObject({
        changed: true,
        value: "follow",
      })
      expect(exportCss(next)).toContain(`${button}: ${follow};`)
      expect(applyControl(next, "button-shape", null, resolve)).toEqual({
        [button]: null,
      })
    }
  })

  test("gives way to the corners of a mood", () => {
    const start = theme({}, "shadcn")
    for (const mood of MOODS) {
      const next = updated(
        start,
        applyRemix(start, moodRemix(mood, start.tokens), resolve),
      )
      expect(next.tokens[button], mood.id).toBe(
        mood.choices["button-shape"] === "pill"
          ? "var(--ui-radius-round)"
          : follow,
      )
    }
  })

  test("of the theme itself counts like one of the preset", () => {
    const start = theme({ "--ui-control-radius": "0.5rem" })
    expect(stateOf("choice", "button-shape", start).value).toBeNull()
    expect(applyControl(start, "button-shape", "follow", resolve)).toEqual({
      [button]: follow,
    })
  })
})

describe("moods", () => {
  test.each(PRESETS)(
    "hold after they are applied over the preset %s",
    (preset) => {
      for (const mood of MOODS) {
        const start = theme({}, preset)
        const remix = moodRemix(mood, start.tokens)
        const next = updated(start, applyRemix(start, remix, resolve))
        expect(readControls(next, resolve).moods, mood.id).toContain(mood.id)
        const [choice] = Object.keys(mood.choices)
        const broken = updated(
          next,
          applyControl(next, "corners", "3px", resolve),
        )
        expect(readControls(broken, resolve).moods, choice).not.toContain(
          mood.id,
        )
      }
    },
  )
})

describe("applyRemix", () => {
  test("drops what the preset already has and fits the brand color", () => {
    const start = theme({}, "material")
    const [own] = EXAMPLE_THEMES.filter(({ name }) => name === "material")
    const token = BUILDER_TOKENS.find((name) => name in own.tokens)!
    expect(
      applyRemix(
        start,
        {
          brand: BRAND,
          parts: [{ control: "any", tokens: { [token]: own.tokens[token] } }],
        },
        resolve,
      ),
    ).toMatchObject({ "--ui-palette-source": BRAND, [token]: null })
  })
})

test("an unknown control throws", () => {
  expect(() => applyControl(theme(), "glitter", "on", resolve)).toThrow(
    "The theme builder has no glitter control",
  )
})
