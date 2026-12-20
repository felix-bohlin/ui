import type { SortDetail } from "../../elements/sortable-table.js"

export type Props = {
  ascendingLabel?: string | undefined
  descendingLabel?: string | undefined
}

export type Events = {
  sort: CustomEvent<SortDetail>
}

export type { SortDetail }
