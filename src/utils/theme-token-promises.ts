import type { TokenPromise } from "../tokens/spec"
import { TOKEN_FACTS } from "./token-facts"

export const THEME_EXCEPTIONS: Record<
  string,
  Partial<Record<"dark" | "light", Record<string, string>>>
> = {
  bootstrap: {
    dark: {
      "--ui-choice-border-color":
        "Bootstrap draws its checks with its 1.9:1 border color",
      "--ui-field-border-color":
        "Bootstrap draws its form controls with its 1.9:1 border color",
      "--ui-focus-ring":
        "Bootstrap draws its focus ring at 25% of its primary blue",
    },
    light: {
      "--ui-choice-border-color":
        "Bootstrap draws its checks with its 1.3:1 border color",
      "--ui-field-border-color":
        "Bootstrap draws its form controls with its 1.3:1 border color",
      "--ui-focus-ring":
        "Bootstrap draws its focus ring at 25% of its primary blue",
    },
  },
  brutalist: {
    dark: {
      "--ui-choice-border-color":
        "neobrutalism keeps its black borders on the dark surface",
      "--ui-field-border-color":
        "neobrutalism keeps its black borders on the dark surface",
    },
    light: {
      "--ui-selected-strong":
        "neobrutalism marks the selected item with its light main color",
    },
  },
  "liquid-glass": {
    dark: {
      "--ui-on-primary":
        "Apple puts white text on its dark mode system blue, 3.2:1",
    },
    light: {
      "--ui-on-primary": "Apple puts white text on its system blue, 3.5:1",
    },
  },
  shadcn: {
    dark: {
      "--ui-field-border-color":
        "shadcn/ui draws its dark inputs with a 15% white border",
      "--ui-focus-ring":
        "shadcn/ui draws its dark focus ring at 50% of a mid gray",
    },
    light: {
      "--ui-field-border-color":
        "shadcn/ui draws its inputs with a 1.26:1 border",
      "--ui-focus-ring":
        "shadcn/ui draws its focus ring at 50% of a light gray",
    },
  },
}

export const themeTokenPromises: Record<string, TokenPromise> =
  Object.fromEntries(
    Object.entries(TOKEN_FACTS)
      .flatMap(([name, { promise }]) =>
        promise ? [[name, promise] as const] : [],
      )
      .toSorted(([a], [b]) => (a < b ? -1 : 1)),
  )

export const promiseColor = (value: string) =>
  value.startsWith("--") ? `var(${value})` : value
