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
  | { bareFallback: true }
  | { bareRead: true }
  | { local: string }
  | { name: string }
  | { type: string }
)

type TokenDescription = {
  note?: string
  what: string
} & ({ effect: string; unset?: never } | { effect?: never; unset?: string })

type Facts = {
  override?: TokenOverride
  promise?: TokenPromise
  tier?: TokenTier
  tierReason?: string
  unit?: "em"
  unscaled?: string
}

type Unset = { description: TokenDescription & { unset: string } }

type Optional = {
  description: TokenDescription
  kind: "optional"
  presence?: true
  read?: string
} & (
  | { example: string; fallback: `var(--_${string}` }
  | { example?: never; extends: string }
  | { example?: never; fallback: string }
)

export type TokenEntry = Facts &
  (
    | { description: string; kind?: "declared" }
    | { description: string; example: string; kind: "local" }
    | (Unset & { example: string; kind: "opt-in" })
    | (Unset & { example: string; kind: "optional"; perComponent: true })
    | {
        description: string
        fallback?: never
        kind: "switch"
        options: string[]
      }
    | {
        description: TokenDescription
        fallback: string
        kind: "switch"
        options: string[]
      }
    | Optional
  )

type ComponentEntry = NameFields & TokenEntry

type SectionFacts = {
  key: string
  note?: string
  readBy?: Record<string, string>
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
