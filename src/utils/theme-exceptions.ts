import {
  fallbackChain,
  scanStylesheet,
} from "../../packages/opui/bin/stylesheet.mjs"
import { unmeasuredContrast } from "../../packages/opui/bin/theme-rules.mjs"
import type { TokenPromise } from "../tokens/spec"
import type { ContrastRow } from "./contrast"
import builderTokens from "./theme-builder-tokens.json" with { type: "json" }

const FACTS = new Map(
  Object.entries(
    builderTokens as Record<
      string,
      { fallback?: string; promise?: TokenPromise }
    >,
  ).map(([name, { fallback, promise }]) => [
    name,
    {
      ...(fallback !== undefined && { fallback: fallbackChain(fallback) }),
      ...(promise && { promise }),
    },
  ]),
)

const both = (values: string[]) =>
  values.length > 1
    ? `${values.slice(0, -1).join(", ")} and ${values.at(-1)}`
    : values[0]

export const builderExceptions = (css: string, rows: ContrastRow[]) => ({
  "unmeasured-contrast": Object.fromEntries(
    unmeasuredContrast(scanStylesheet(css), FACTS)
      .flatMap(({ token }) => {
        const measured = rows.filter((row) => row.token === token)
        const results = measured.flatMap((row) => row.results)
        if (
          measured.length === 0 ||
          results.some(({ status, value }) => status !== "pass" || !value)
        ) {
          return []
        }
        const lowest = Math.min(...results.map(({ value }) => value ?? 0))
        const against = measured.map((row) =>
          fallbackChain(row.against).join(" or "),
        )
        return [
          [
            token,
            `${Math.floor(lowest * 10) / 10}:1 or more against ${both(against)}, measured in the Theme builder`,
          ] as const,
        ]
      })
      .toSorted(([a], [b]) => a.localeCompare(b)),
  ),
})
