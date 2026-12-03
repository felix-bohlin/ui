import type { DeprecatedToken } from "./deprecated.ts"

export const RENAMED_TOKENS = {
  "--ui-code-bg-alpha-dark": "--ui-code-bg-strength-dark",
  "--ui-code-bg-alpha-light": "--ui-code-bg-strength-light",
  "--ui-drawer-handle-border-color": "--ui-drawer-handle-bg-color",
  "--ui-drawer-radius": "--ui-drawer-block-radius",
  "--ui-field-invalid-helper-font-weight":
    "--ui-field-helper-invalid-font-weight",
}

export const DEPRECATED_TOKENS: Record<string, DeprecatedToken> = {}
