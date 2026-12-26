import type { ReactionDetail } from "../../elements/reactions.js"

export type ReactionsItem = {
  "aria-label": string
  checked?: boolean | undefined
  label: string
  value: string
}

export type Props = {
  items?: ReactionsItem[] | undefined
  name?: string | undefined
  quick?: ReactionsItem | undefined
} & ({ "aria-label": string } | { "aria-labelledby": string })

export type Events = {
  reaction: CustomEvent<ReactionDetail>
}

export type { ReactionDetail }
