import { styleObject } from "../style"
import type { TableColumnProps as Props } from "./types.react"

export default function TableColumn({ style, width, ...rest }: Props) {
  return <col style={styleObject({ width }, style)} {...rest} />
}
