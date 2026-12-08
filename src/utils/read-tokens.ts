import type { TokenProbe, TokenReadings } from "./dtcg-tokens.ts"

export const readTokens = ({
  modes,
  probes,
}: {
  modes: readonly {
    contrast: "more" | "normal"
    name: string
    scheme: "dark" | "light"
  }[]
  probes: TokenProbe[]
}): TokenReadings => {
  const REGISTERED: Record<string, string[]> = {
    dimension: ["<length>", "0px", "1px"],
    duration: ["<time>", "0s", "1s"],
    number: ["<number> | <percentage>", "0", "1"],
  }
  const PROPERTIES: Record<string, string> = {
    color: "color",
    cubicBezier: "transition-timing-function",
    fontFamily: "font-family",
    fontWeight: "font-weight",
    shadow: "box-shadow",
    strokeStyle: "border-top-style",
  }
  const UNINHERITED = ["cubicBezier", "shadow", "strokeStyle"]
  const PASSES = [
    { fontFamily: "serif", fontWeight: "400" },
    {
      color: "oklch(0.6 0.2 30 / 0.5)",
      fontFamily: "monospace",
      fontSize: "2em",
      fontWeight: "700",
    },
  ]
  const html = document.documentElement
  const PROPERTY_SHEET = "opui-token-probes"
  if (!document.getElementById(PROPERTY_SHEET)) {
    const style = document.createElement("style")
    style.id = PROPERTY_SHEET
    style.textContent = Object.entries(REGISTERED)
      .flatMap(([type, [syntax, ...initial]]) =>
        initial.map(
          (value, pass) =>
            `@property --opui-probe-${pass}-${type} { syntax: "${syntax}"; inherits: false; initial-value: ${value}; }`,
        ),
      )
      .join("\n")
    document.head.append(style)
  }
  const read = ({ fallback, name }: TokenProbe) =>
    `var(${name}${fallback === undefined ? "" : `, ${fallback}`})`
  const hosts = modes.map((mode) => {
    const host = document.createElement("div")
    host.className = `ui-scope ui-${mode.scheme}${mode.contrast === "more" ? " ui-contrast-more" : ""}`
    host.hidden = true
    host.style.color = "oklch(0 0 0 / 0)"
    const wrappers = PASSES.map((pass) => {
      const wrapper = document.createElement("div")
      Object.assign(wrapper.style, pass)
      host.append(wrapper)
      return wrapper
    })
    const elements = probes.map((probe) =>
      wrappers.map((wrapper, pass) => {
        const element = document.createElement("div")
        const value = read(probe)
        element.style.setProperty("--opui-probe-css", value)
        const type = probe.type ?? ""
        if (type === "color") {
          element.style.color = `oklch(from ${value} l c h / alpha)`
        } else if (type in REGISTERED) {
          element.style.setProperty(`--opui-probe-${pass}-${type}`, value)
        } else if (type in PROPERTIES) {
          element.style.setProperty(PROPERTIES[type], value)
        }
        wrapper.append(element)
        return element
      }),
    )
    return { elements, host }
  })
  const fontSize = [
    html.style.getPropertyValue("font-size"),
    html.style.getPropertyPriority("font-size"),
  ]
  const classes = ["ui-contrast-more", "ui-contrast-normal"].filter((name) =>
    html.classList.contains(name),
  )
  const neutral =
    modes.every((mode) => mode.contrast === "more") ||
    (!html.classList.contains("ui-contrast-more") &&
      (html.classList.contains("ui-contrast-normal") ||
        !matchMedia("(prefers-contrast: more)").matches))
  const sized = getComputedStyle(html).fontSize === "16px"
  if (!sized) html.style.setProperty("font-size", "16px", "important")
  if (!neutral) {
    html.classList.remove("ui-contrast-more")
    html.classList.add("ui-contrast-normal")
  }
  for (const { host } of hosts) document.body.append(host)
  try {
    const computed = hosts.map(({ elements, host }) => {
      const hostStyle = getComputedStyle(host)
      return probes.map((probe, index) => {
        const type = probe.type ?? ""
        const [a, b] = elements[index].map((element, pass) => {
          const styles = getComputedStyle(element)
          if (type in REGISTERED) {
            return styles.getPropertyValue(`--opui-probe-${pass}-${type}`)
          }
          return type in PROPERTIES
            ? styles.getPropertyValue(PROPERTIES[type])
            : ""
        })
        const css = getComputedStyle(elements[index][0])
          .getPropertyValue("--opui-probe-css")
          .trim()
        const valid =
          a === b &&
          (!UNINHERITED.includes(type) || CSS.supports(PROPERTIES[type], css))
        const value = valid ? a.trim() : ""
        const layers: {
          element: HTMLElement
          parent: HTMLElement
          rest: string
        }[] = []
        if (type === "shadow" && value !== "" && value !== "none") {
          let depth = 0
          let start = 0
          const parts: string[] = []
          for (let at = 0; at <= value.length; at++) {
            const char = value[at]
            if (char === "(") depth++
            else if (char === ")") depth--
            else if (at === value.length || (char === "," && depth === 0)) {
              parts.push(value.slice(start, at).trim())
              start = at + 1
            }
          }
          for (const part of parts) {
            const match = /^([a-z-]+\([^)]*\)|[a-z]+)\s*(.*)$/i.exec(part)
            const element = document.createElement("div")
            element.style.color = `oklch(from ${match?.[1]} l c h / alpha)`
            layers.push({
              element,
              parent: elements[index][0],
              rest: match?.[2] ?? part,
            })
          }
        }
        return {
          css,
          layers,
          name: probe.name,
          set: hostStyle.getPropertyValue(probe.name).trim() !== "",
          value,
        }
      })
    })
    for (const { element, parent } of computed
      .flat()
      .flatMap(({ layers }) => layers)) {
      parent.append(element)
    }
    return Object.fromEntries(
      modes.map((mode, index) => [
        mode.name,
        Object.fromEntries(
          computed[index].map(({ css, layers, name, set, value }) => [
            name,
            {
              computed:
                layers.length > 0
                  ? layers
                      .map(({ element, rest }) =>
                        `${getComputedStyle(element).color} ${rest}`.trim(),
                      )
                      .join(", ")
                  : value,
              css,
              set,
            },
          ]),
        ),
      ]),
    )
  } finally {
    for (const { host } of hosts) host.remove()
    if (!neutral) {
      html.classList.remove("ui-contrast-normal")
      html.classList.add(...classes)
    }
    if (!sized) html.style.setProperty("font-size", fontSize[0], fontSize[1])
  }
}
