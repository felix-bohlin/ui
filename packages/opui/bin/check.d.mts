export declare function checkHtml(html: string): {
  fields: number
  problems: { line: number; message: string }[]
}

export type ThemeRule =
  | "contrast-revert"
  | "deprecated-token"
  | "em-unit"
  | "every-scope"
  | "inherited-revert"
  | "renamed-token"
  | "restated-fallback"
  | "scaled-size"
  | "scope-hue"
  | "switch-ancestor"
  | "switch-value"
  | "unknown-token"
  | "unmeasured-contrast"

export type ThemeProblem = {
  line: number
  message: string
  rule: ThemeRule
  severity: "error" | "warning"
  token: string
  url: string
}

export type ThemeExceptions = Partial<Record<ThemeRule, Record<string, string>>>

export declare function checkTheme(
  css: string,
  options?: { base?: string; exceptions?: ThemeExceptions; tokens?: object },
): {
  excepted: (ThemeProblem & { reason: string })[]
  problems: ThemeProblem[]
  tokens: number
}
