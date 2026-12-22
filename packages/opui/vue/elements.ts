import type { HTMLAttributes, ReservedProps } from "vue"
import type {
  AddDetail,
  RejectDetail,
  RemoveDetail,
  RetryDetail,
} from "../components/FileUpload/types"
import type { ReactionDetail } from "../components/Reactions/types"
import type { SortDetail } from "../components/SortableTable/types"
import type { CalloutElement } from "../elements/callout.js"
import type { CharacterCountElement } from "../elements/character-count.js"
import type { ComboboxElement } from "../elements/combobox.js"
import type { CopyElement } from "../elements/copy.js"
import type { FileUploadElement } from "../elements/file-upload.js"
import type { PasswordToggleElement } from "../elements/password-toggle.js"
import type { ReactionsElement } from "../elements/reactions.js"
import type { SelectAllElement } from "../elements/select-all.js"
import type { SortableTableElement } from "../elements/sortable-table.js"
import type { StepButtonElement } from "../elements/step-button.js"
import type { ToasterElement } from "../elements/toaster.js"

type CustomElement<
  Instance extends HTMLElement,
  Attributes = object,
> = new () => Instance & { $props: Attributes & HTMLAttributes & ReservedProps }

declare module "vue" {
  interface AnchorHTMLAttributes {
    interestfor?: string | undefined
  }

  interface ButtonHTMLAttributes {
    command?: string | undefined
    commandfor?: string | undefined
    interestfor?: string | undefined
    popovertarget?: string | undefined
    popovertargetaction?: "hide" | "show" | "toggle" | undefined
  }

  interface GlobalComponents {
    "opui-callout": CustomElement<
      CalloutElement,
      { onDismiss?: ((event: Event) => void) | undefined }
    >
    "opui-character-count": CustomElement<
      CharacterCountElement,
      { label?: string | undefined }
    >
    "opui-combobox": CustomElement<ComboboxElement>
    "opui-copy": CustomElement<
      CopyElement,
      { copiedLabel?: string | undefined; failedLabel?: string | undefined }
    >
    "opui-file-upload": CustomElement<
      FileUploadElement,
      {
        onAdd?: ((event: CustomEvent<AddDetail>) => void) | undefined
        onReject?: ((event: CustomEvent<RejectDetail>) => void) | undefined
        onRemove?: ((event: CustomEvent<RemoveDetail>) => void) | undefined
        onRetry?: ((event: CustomEvent<RetryDetail>) => void) | undefined
      }
    >
    "opui-password-toggle": CustomElement<PasswordToggleElement>
    "opui-reactions": CustomElement<
      ReactionsElement,
      {
        onReaction?: ((event: CustomEvent<ReactionDetail>) => void) | undefined
        quickLabel?: string | undefined
        quickText?: string | undefined
        quickValue?: string | undefined
      }
    >
    "opui-select-all": CustomElement<SelectAllElement>
    "opui-sortable-table": CustomElement<
      SortableTableElement,
      {
        ascendingLabel?: string | undefined
        descendingLabel?: string | undefined
        onSort?: ((event: CustomEvent<SortDetail>) => void) | undefined
        reorder?: "" | boolean | undefined
      }
    >
    "opui-step-button": CustomElement<StepButtonElement>
    "opui-toaster": CustomElement<
      ToasterElement,
      {
        closeLabel?: string | undefined
        duration?: number | undefined
        limit?: number | undefined
        onDismiss?: ((event: Event) => void) | undefined
      }
    >
    selectedcontent: CustomElement<HTMLElement>
  }

  interface HTMLAttributes {
    focusgroup?: string | undefined
    popover?: "" | "auto" | "hint" | "manual" | true | undefined
  }

  interface InputHTMLAttributes {
    popovertarget?: string | undefined
    popovertargetaction?: "hide" | "show" | "toggle" | undefined
  }
}
