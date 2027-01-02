import {
  colorToOklch,
  formatOklch,
  oklchGamut,
  type Oklch,
} from "./color-utils"

const COLUMNS = 90

const ROWS = 28

export const PAD_TOP = 0.92

export const PAD_BOTTOM = 0.3

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export const maxChroma = (lightness: number, hue: number) => {
  let low = 0
  let high = 0.4
  for (let step = 0; step < 12; step++) {
    const middle = (low + high) / 2
    if (oklchGamut(lightness, middle, hue) === "srgb") low = middle
    else high = middle
  }
  return low
}

export const padPoint = ({ H, L }: Pick<Oklch, "H" | "L">) => ({
  x: clamp(H / 360, 0, 1),
  y: clamp((PAD_TOP - L) / (PAD_TOP - PAD_BOTTOM), 0, 1),
})

export const padColor = (x: number, y: number, vividness: number): Oklch => {
  const H = Math.round(clamp(x, 0, 1) * 359)
  const L = +(PAD_TOP - clamp(y, 0, 1) * (PAD_TOP - PAD_BOTTOM)).toFixed(3)
  return { C: +(maxChroma(L, H) * vividness).toFixed(3), H, L }
}

const isBrowser = typeof HTMLElement !== "undefined"

const Base = isBrowser ? HTMLElement : (class {} as typeof HTMLElement)

export class ColorPad extends Base {
  #color: Oklch = { C: 0.1, H: 250, L: 0.6 }

  #chroma: number[] = []

  #drawn = -1

  #vividness = 1

  get #area() {
    return this.querySelector<HTMLElement>("[data-pad-area]")!
  }

  get #range() {
    return this.querySelector<HTMLInputElement>("[data-pad-vividness]")!
  }

  get value() {
    return formatOklch(this.#color)
  }

  set value(value: string) {
    const color = colorToOklch(value)
    if (!color || value === this.value) return
    const most = maxChroma(color.L, color.H)
    this.#vividness = most > 0.001 ? clamp(color.C / most, 0, 1) : 0
    this.#color =
      color.C < 0.002 ? { ...color, H: this.#color.H } : { ...color }
    this.#render()
  }

  connectedCallback() {
    const area = this.#area
    const range = this.#range
    const move = (event: PointerEvent) => {
      const box = area.getBoundingClientRect()
      this.#pick(
        (event.clientX - box.left) / box.width,
        (event.clientY - box.top) / box.height,
      )
      this.#emit("input")
    }
    area.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return
      event.preventDefault()
      area.focus({ preventScroll: true })
      area.setPointerCapture(event.pointerId)
      area.classList.add("is-picking")
      if (this.#vividness < 0.05) this.#vividness = 0.85
      move(event)
    })
    area.addEventListener("pointermove", (event) => {
      if (area.classList.contains("is-picking")) move(event)
    })
    const release = () => {
      if (!area.classList.contains("is-picking")) return
      area.classList.remove("is-picking")
      this.#emit("change")
    }
    area.addEventListener("pointerup", release)
    area.addEventListener("pointercancel", release)
    area.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 10 : 1
      const moves: Record<string, [number, number]> = {
        ArrowDown: [0, step * 0.01],
        ArrowLeft: [-step * 2, 0],
        ArrowRight: [step * 2, 0],
        ArrowUp: [0, -step * 0.01],
      }
      const by = moves[event.key]
      if (!by) return
      event.preventDefault()
      const { x, y } = padPoint(this.#color)
      const turned = (((x * 360 + by[0]) % 360) + 360) % 360
      this.#pick(turned / 359, y + by[1] / (PAD_TOP - PAD_BOTTOM))
      this.#emit("change")
    })
    range.addEventListener("input", () => {
      this.#vividness = Number(range.value) / 100
      const { x, y } = padPoint(this.#color)
      this.#pick((x * 360) / 359, y)
      this.#emit("input")
    })
    range.addEventListener("change", () => this.#emit("change"))
    this.#render()
  }

  #emit(type: "change" | "input") {
    this.dispatchEvent(new Event(type, { bubbles: true }))
  }

  #pick(x: number, y: number) {
    this.#color = padColor(x, y, this.#vividness)
    this.#render()
  }

  #draw() {
    const vividness = Math.max(0.15, this.#vividness)
    if (Math.abs(vividness - this.#drawn) < 0.01) return
    const context = this.querySelector("canvas")?.getContext("2d")
    if (!context) return
    this.#drawn = vividness
    const { canvas } = context
    canvas.width = COLUMNS
    canvas.height = ROWS
    for (let row = 0; row < ROWS; row++) {
      const L = PAD_TOP - (row / (ROWS - 1)) * (PAD_TOP - PAD_BOTTOM)
      for (let column = 0; column < COLUMNS; column++) {
        const H = (column / (COLUMNS - 1)) * 360
        const index = row * COLUMNS + column
        this.#chroma[index] ??= maxChroma(L, H)
        context.fillStyle = `oklch(${L} ${this.#chroma[index] * vividness} ${H})`
        context.fillRect(column, row, 1, 1)
      }
    }
  }

  #render() {
    const { x, y } = padPoint(this.#color)
    const { H, L } = this.#color
    const area = this.#area
    this.style.setProperty("--pad-color", this.value)
    this.style.setProperty("--pad-x", `${x * 100}%`)
    this.style.setProperty("--pad-y", `${y * 100}%`)
    area.setAttribute("aria-valuenow", `${Math.round(H)}`)
    area.setAttribute(
      "aria-valuetext",
      `Hue ${Math.round(H)} degrees, lightness ${Math.round(L * 100)}%`,
    )
    const vividness = Math.round(this.#vividness * 100)
    if (Number(this.#range.value) !== vividness) {
      this.#range.value = `${vividness}`
    }
    this.#range.setAttribute("aria-valuetext", `${vividness}%`)
    this.#draw()
  }
}

if (isBrowser && !customElements.get("color-pad")) {
  customElements.define("color-pad", ColorPad)
}
