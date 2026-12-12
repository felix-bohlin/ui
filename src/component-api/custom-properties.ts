import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { scanStylesheet } from "../../packages/opui/bin/stylesheet.mjs"
import { catalog } from "./catalog.glob"
import localDefaults from "./local-defaults.json" with { type: "json" }
import type { CustomProperties } from "./types"

const modules = import.meta.glob<{ default: CustomProperties }>(
  "./custom-properties/*.ts",
  { eager: true },
)

export const customProperties: Record<string, CustomProperties> =
  Object.fromEntries(
    Object.entries(modules).map(([file, module]) => [
      path.basename(file, ".ts"),
      module.default,
    ]),
  )

const stylesheetPath = (stylesheet: string) =>
  path.resolve("packages/opui/css/components", `${stylesheet}.css`)

export const pageStylesheets = (slug: string) => {
  const declared = catalog
    .stylesheetsOf(slug)
    .filter((stylesheet) => existsSync(stylesheetPath(stylesheet)))
  if (declared.length > 0) return declared
  return existsSync(stylesheetPath(slug)) ? [slug] : []
}

export const declaredCustomProperties = (stylesheet: string) =>
  [
    ...new Set(
      scanStylesheet(readFileSync(stylesheetPath(stylesheet), "utf8"))
        .declarations.map(({ property }) => property)
        .filter((property) => property.startsWith("--_")),
    ),
  ].toSorted()

const defaults: Record<string, Record<string, string[]>> = localDefaults

export const customPropertyRows = (stylesheet: string) =>
  Object.entries(customProperties[stylesheet] ?? {})
    .map(([name, property]) => ({
      default: defaults[stylesheet]?.[name],
      name,
      ...property,
    }))
    .toSorted((a, b) => a.name.localeCompare(b.name))
