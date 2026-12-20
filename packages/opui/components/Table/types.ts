export type Props = {
  density?: "dense" | "normal" | "spacious" | undefined
  flush?: boolean | undefined
  overflow?: "scroll" | "wrap" | undefined
  stickyHeader?: boolean | undefined
}

export type TableCellProps = {
  numeric?: boolean | undefined
}

export type TableColumnProps = {
  width?: string | undefined
}

export type TableHeaderCellProps = TableCellProps & {
  sortable?: boolean | undefined
}
