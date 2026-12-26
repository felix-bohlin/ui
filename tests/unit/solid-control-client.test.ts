import { describe, expect, test, vi } from "vitest"

const browserBuild = vi.hoisted(
  () => "../../node_modules/solid-js/dist/solid.js",
)

vi.mock("solid-js", () => import(browserBuild))

vi.mock("@solidjs/web", () => ({
  isServer: false,
  setProperty: (
    node: Record<string, unknown>,
    name: string,
    value: unknown,
  ) => {
    node[name] = value
  },
}))

const { createRoot, createSignal, flush } = await import("solid-js")
const { control } = await import("../../packages/opui/components/solid")

describe("control on a client render", () => {
  test("writes checked to the property and leaves the default alone", () => {
    const input: Record<string, unknown> = {}
    control(
      () => true,
      () => false,
    ).ref(input as unknown as Element)
    expect(input).toEqual({ checked: true })
  })

  test("writes only a default to the default property when there is no value", () => {
    const box: Record<string, unknown> = {}
    control(
      () => undefined,
      () => true,
    ).ref(box as unknown as Element)
    expect(box).toEqual({ defaultChecked: true })
  })

  test("writes nothing when there is neither", () => {
    const box: Record<string, unknown> = {}
    control(() => undefined).ref(box as unknown as Element)
    expect(box).toEqual({})
  })

  test("writes the value it reads now into a node that replaces the first, and nothing again into the same node", () => {
    const first: Record<string, unknown> = {}
    const second: Record<string, unknown> = {}
    const [checked, setChecked] = createSignal(true)
    let ref = (_node: Element) => {}
    createRoot(() => {
      ref = control(checked).ref
    })
    flush()
    ref(first as unknown as Element)
    setChecked(false)
    flush()
    expect(first).toEqual({ checked: false })
    first.checked = true
    ref(first as unknown as Element)
    expect(first).toEqual({ checked: true })
    ref(second as unknown as Element)
    expect(second).toEqual({ checked: false })
  })

  test("writes the default it reads now into a node that replaces the first", () => {
    const first: Record<string, unknown> = {}
    const second: Record<string, unknown> = {}
    const [fallback, setFallback] = createSignal(false)
    let ref = (_node: Element) => {}
    createRoot(() => {
      ref = control(() => undefined, fallback).ref
    })
    flush()
    ref(first as unknown as Element)
    setFallback(true)
    flush()
    ref(second as unknown as Element)
    expect(second).toEqual({ defaultChecked: true })
  })

  test("writes a default that changes to the default property, and leaves checked to the user", () => {
    const box: Record<string, unknown> = {}
    const [fallback, setFallback] = createSignal(false)
    createRoot(() => {
      control(() => undefined, fallback).ref(box as unknown as Element)
    })
    flush()
    expect(box).toEqual({ defaultChecked: false })
    setFallback(true)
    flush()
    expect(box).toEqual({ defaultChecked: true })
  })
})
