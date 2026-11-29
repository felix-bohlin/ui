import type { Props } from "./types.react"

export default function SelectButton(rest: Props) {
  return (
    <button {...rest}>
      <selectedcontent
        dangerouslySetInnerHTML={{ __html: "" }}
        suppressHydrationWarning
      />
    </button>
  )
}
