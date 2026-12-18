import type {} from "vue"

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

  interface HTMLAttributes {
    focusgroup?: string | undefined
    popover?: "" | "auto" | "hint" | "manual" | true | undefined
  }

  interface InputHTMLAttributes {
    popovertarget?: string | undefined
    popovertargetaction?: "hide" | "show" | "toggle" | undefined
  }
}
