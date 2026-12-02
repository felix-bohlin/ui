import type { NameFields } from "../component-api/token-names.ts"

export type TokenTier = "component" | "global" | "local" | "primitive" | "scale"

export const tokenTiers = [
  "primitive",
  "scale",
  "global",
  "component",
  "local",
] as const satisfies TokenTier[]

export const tokenTierNotes = {
  component: "Changes one component, like the button's corners.",
  global:
    "Changes one job everywhere, like the corners of every component. Some are unset until you set them.",
  local: "Changes one element. Set by a prop or a style, never by a theme.",
  primitive: "Changes many things at once, like the brand color.",
  scale: "A ready-made step for your own CSS. Components don't use it.",
} satisfies Record<TokenTier, string>

export const SURFACES = [
  "--ui-surface",
  "--ui-surface-filled",
  "--ui-surface-raised",
  "--ui-surface-tonal",
]

export type TokenPromise = {
  against: string[]
  fallback?: string
  ratio: 3 | 4.5
}

export type TokenOverride = { reason: string } & (
  | { bareRead: true }
  | { name: string }
  | { type: string }
)

type Facts = {
  description: string
  override?: TokenOverride
  promise?: TokenPromise
  tier?: TokenTier
}

type Optional = {
  example?: string
  kind: "optional"
  presence?: true
  read?: string
} & ({ extends: string } | { fallback: string })

export type TokenEntry = Facts &
  (
    | { kind?: "declared" }
    | { example: string; kind: "local" | "opt-in" }
    | { example: string; kind: "optional"; perComponent: true }
    | { fallback?: string; kind: "switch"; options: string[] }
    | Optional
  )

type ComponentEntry = NameFields & TokenEntry

type SectionFacts = {
  key: string
  note?: string
  tier: TokenTier
  title: string
}

export type TokenSection = SectionFacts &
  (
    | { tokens: ComponentEntry[] }
    | { tokens: Record<string, TokenEntry> }
    | {
        describe: (step: {
          family: string
          lightness?: string
          step: number
        }) => string
        source: "palette"
      }
  )
