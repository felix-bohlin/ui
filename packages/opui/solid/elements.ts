import type {} from "@solidjs/web/jsx-runtime"
import type {
  AddDetail,
  RejectDetail,
  RemoveDetail,
  RetryDetail,
} from "../components/FileUpload/types"
import type { ReactionDetail } from "../components/Reactions/types"
import type { SortDetail } from "../components/SortableTable/types"

declare module "@solidjs/web/jsx-runtime" {
  namespace JSX {
    interface HTMLAttributes<T> {
      focusgroup?: string | RemoveAttribute
      interestfor?: string | RemoveAttribute
    }

    interface IntrinsicElements {
      "opui-callout": HTMLAttributes<HTMLElement> & {
        onDismiss?: EventHandlerUnion<HTMLElement, Event> | undefined
      }
      "opui-character-count": HTMLAttributes<HTMLElement> & {
        label?: string | RemoveAttribute
      }
      "opui-combobox": HTMLAttributes<HTMLElement>
      "opui-copy": HTMLAttributes<HTMLElement> & {
        "copied-label"?: string | RemoveAttribute
        "failed-label"?: string | RemoveAttribute
      }
      "opui-file-upload": HTMLAttributes<HTMLElement> & {
        onAdd?:
          | EventHandlerUnion<HTMLElement, CustomEvent<AddDetail>>
          | undefined
        onReject?:
          | EventHandlerUnion<HTMLElement, CustomEvent<RejectDetail>>
          | undefined
        onRemove?:
          | EventHandlerUnion<HTMLElement, CustomEvent<RemoveDetail>>
          | undefined
        onRetry?:
          | EventHandlerUnion<HTMLElement, CustomEvent<RetryDetail>>
          | undefined
      }
      "opui-password-toggle": HTMLAttributes<HTMLElement>
      "opui-reactions": HTMLAttributes<HTMLElement> & {
        onReaction?:
          | EventHandlerUnion<HTMLElement, CustomEvent<ReactionDetail>>
          | undefined
        "quick-label"?: string | RemoveAttribute
        "quick-text"?: string | RemoveAttribute
        "quick-value"?: string | RemoveAttribute
      }
      "opui-select-all": HTMLAttributes<HTMLElement>
      "opui-sortable-table": HTMLAttributes<HTMLElement> & {
        "ascending-label"?: string | RemoveAttribute
        "descending-label"?: string | RemoveAttribute
        onSort?:
          | EventHandlerUnion<HTMLElement, CustomEvent<SortDetail>>
          | undefined
        reorder?: BooleanAttribute | RemoveAttribute
      }
      "opui-step-button": HTMLAttributes<HTMLElement>
      "opui-toaster": HTMLAttributes<HTMLElement> & {
        "close-label"?: string | RemoveAttribute
        duration?: number | RemoveAttribute
        limit?: number | RemoveAttribute
        onDismiss?: EventHandlerUnion<HTMLElement, Event> | undefined
      }
    }
  }
}
