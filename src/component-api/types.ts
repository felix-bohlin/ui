import type { ComponentFramework, Framework } from "./frameworks"
import type { ApiKey } from "./keyboard"

export type ApiKeyboard = {
  description: string
  keys: ApiKey[]
}

export type ApiPart = {
  anchorName?: string
  code?: string
  component?: string
  description: string
  htmlDescription?: string
  legacy?: { props?: string[]; slots?: string[] }
  model?: boolean
  props?: string[]
  selector: string
  slots?: string[]
}

type ApiElement = {
  members: {
    description: string
    kind: "event" | "method" | "property"
    name: string
  }[]
  tag: string
}

export type ApiHydration = {
  description: string
  fallback?: string
  prop: string
}

export type ApiOption = {
  attribute?: string
  class?: string
  cssVar?: string
  default?: string
  description: string
  frameworks?: Framework[]
  group?: string
  htmlDescription?: string
  key?: string
  part?: string
  prop: string
  values?: Partial<Record<string, string | null>>
} & ({ inherited: true; type: string } | { inherited?: never; type?: string })

type ApiModel = {
  description: string
  hydration?: Omit<ApiHydration, "prop">
  prop: string
  reported?: string
  type: string
}

export type CustomProperties = Record<
  string,
  { description: string; kind: "input" | "output" }
>

export type DocsPage = {
  apis?: string[]
  base?: string
  examples?: string[]
  fallbacks?: Record<string, string>
  features?: { core?: string[]; ignore?: string[] }
  title: string
  uses?: string[]
}

export type ComponentApi = {
  component: string
  css?: string[]
  elements?: ApiElement[]
  hydration?: Partial<
    Record<Exclude<ComponentFramework, "astro"> | "default", ApiHydration[]>
  >
  keyboard?: ApiKeyboard[]
  model?: ApiModel & {
    frameworks?: Partial<Record<ComponentFramework, ApiModel[]>>
  }
  notes?: Partial<Record<Framework | "default", string>>
  options: ApiOption[]
  page?: string
  parts: ApiPart[]
  root: Pick<
    ApiPart,
    "anchorName" | "code" | "description" | "htmlDescription" | "selector"
  >
  slots?: { description: string; name: string }[]
  source?: string
}
