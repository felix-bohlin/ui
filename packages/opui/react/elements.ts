import type {} from "react"

declare module "react" {
  interface CSSProperties {
    [key: `--${string}`]: number | string | undefined
  }

  interface HTMLAttributes<T> {
    command?: string | undefined
    commandfor?: string | undefined
    focusgroup?: string | undefined
    interestfor?: string | undefined
  }

  namespace JSX {
    interface IntrinsicElements {
      "opui-callout": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      >
      "opui-character-count": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      > & { label?: string | undefined }
      "opui-combobox": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      >
      "opui-copy": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        "copied-label"?: string | undefined
        "failed-label"?: string | undefined
      }
      "opui-file-upload": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      >
      "opui-password-toggle": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      >
      "opui-reactions": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        "quick-label"?: string | undefined
        "quick-text"?: string | undefined
        "quick-value"?: string | undefined
      }
      "opui-select-all": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      >
      "opui-sortable-table": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        "ascending-label"?: string | undefined
        "descending-label"?: string | undefined
        reorder?: "" | boolean | undefined
      }
      "opui-step-button": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      >
      "opui-toaster": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        "close-label"?: string | undefined
        duration?: number | undefined
        limit?: number | undefined
      }
      selectedcontent: DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      >
    }
  }
}
