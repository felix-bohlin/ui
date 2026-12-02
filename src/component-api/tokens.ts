import card from "./card/api.ts"
import dialog from "./dialog/api.ts"
import drawer from "./drawer/api.ts"
import type { ApiToken, ComponentApi } from "./types"

export const TOKEN_SPEC_APIS: ComponentApi[] = [card, dialog, drawer]

export type SpecToken = {
  component: string
  description: string
  kind: "mode" | "opt-in" | "optional"
  local: string
  name: string
  presence: boolean
  read: string
  sheet: string
  theme: string
  tier: NonNullable<ApiToken["tier"]>
}

export const componentSlug = (api: ComponentApi) =>
  api.component.replaceAll(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()

const ending = (token: ApiToken) => {
  if (token.property === "size") {
    return [token.max && "max", token.axis, "size"].filter(Boolean).join("-")
  }
  if (token.max) {
    throw new Error(`max only bounds a size, not -${token.property}`)
  }
  if (token.axis && !["margin", "padding"].includes(token.property)) {
    throw new Error(
      `an axis names a size, margin or padding, not -${token.property}`,
    )
  }
  return [token.property, token.axis].filter(Boolean).join("-")
}

export const tokenName = (component: string, token: ApiToken) =>
  `--ui-${[component, token.part, token.state, ending(token)].filter(Boolean).join("-")}`

const VAR = /^var\((--[\w-]+)(?:,\s*([\s\S]*))?\)$/

export const fallbackChain = (value: string): string[] => {
  const match = value.trim().match(VAR)
  if (!match) return [value.trim()]
  return [match[1], ...(match[2] ? fallbackChain(match[2]) : [])]
}

const firstLink = (value: string) => {
  const match = value.trim().match(VAR)
  return match ? `var(${match[1]})` : value
}

const sentence = (text: string) => (text.endsWith(".") ? text : `${text}.`)

export const resolveTokens = (apis = TOKEN_SPEC_APIS): SpecToken[] => {
  const entries = apis.flatMap((api) =>
    (api.tokens?.list ?? []).map((token) => {
      const component = componentSlug(api)
      return { component, name: tokenName(component, token), token }
    }),
  )
  const byName = new Map(entries.map((entry) => [entry.name, entry]))
  if (byName.size !== entries.length) {
    const names = entries.map(({ name }) => name)
    const twice = names.filter((name, index) => names.indexOf(name) !== index)
    throw new Error(`the token spec derives ${twice.join(", ")} twice`)
  }
  const extended = (name: string, key: string) => {
    const target = byName.get(`--ui-${key}`)
    if (!target) {
      throw new Error(`${name} extends ${key}, which no token spec derives`)
    }
    return target
  }
  const readOf = (name: string): string => {
    const { token } = byName.get(name)!
    if ("example" in token) return `var(${name})`
    const fallback =
      "extends" in token
        ? readOf(extended(name, token.extends).name)
        : (token.read ?? token.fallback)
    return `var(${name}, ${fallback})`
  }
  const chainOf = (name: string): string[] => {
    const { token } = byName.get(name)!
    if ("example" in token) return []
    if ("extends" in token) {
      const target = extended(name, token.extends).name
      return [target, ...chainOf(target)]
    }
    return fallbackChain(token.fallback)
  }
  const describe = (name: string) => {
    const { token } = byName.get(name)!
    const { description } = token
    if ("text" in description) return description.text
    const unset =
      description.unset ??
      (chainOf(name).length > 0
        ? chainOf(name)
            .map((link) => `\`${link}\``)
            .join(", then ")
        : undefined)
    if (unset === undefined) {
      throw new Error(
        `${name} is opt-in: its description says what an unset theme gets in unset`,
      )
    }
    return [
      sentence(`${description.what}. When unset, ${unset}`),
      description.note,
    ]
      .filter(Boolean)
      .join(" ")
  }
  return entries.map(({ component, name, token }) => ({
    component,
    description: describe(name),
    kind: "kind" in token ? token.kind : "optional",
    local: `--_${name.slice("--ui-".length)}`,
    name,
    presence: "presence" in token && token.presence === true,
    read: readOf(name),
    sheet: token.sheet ?? component,
    theme:
      "example" in token
        ? token.example
        : "extends" in token
          ? `var(--ui-${token.extends})`
          : firstLink(token.fallback),
    tier: token.tier ?? "component",
  }))
}

export const intakeRules = (apis = TOKEN_SPEC_APIS) => {
  const tokens = resolveTokens(apis)
  const sheets = [...new Set(tokens.map((token) => token.sheet))].toSorted()
  return sheets.map((sheet) => {
    const owner = apis.find((api) => componentSlug(api) === sheet)
    if (!owner?.tokens) {
      throw new Error(
        `tokens are read in ${sheet}.css, but no token spec gives its intake selector`,
      )
    }
    return {
      selector: owner.tokens.intake,
      sheet,
      tokens: tokens
        .filter((token) => token.sheet === sheet)
        .toSorted((a, b) => (a.local < b.local ? -1 : 1)),
    }
  })
}

export const intakeLocals = () =>
  new Set(resolveTokens().map((token) => token.local))
