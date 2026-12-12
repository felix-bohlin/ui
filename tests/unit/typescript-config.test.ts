import { globSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import ts from "typescript"
import { describe, expect, test } from "vitest"

const repoConfig = () => {
  const { config } = ts.readConfigFile("tsconfig.json", ts.sys.readFile)
  return ts.parseJsonConfigFileContent(config, ts.sys, process.cwd())
}

const repoOptions = () => repoConfig().options

const codeBesideExports = (source: string) =>
  ts
    .createSourceFile("sample.mjs", source, ts.ScriptTarget.Latest)
    .statements.filter(
      (statement) =>
        !ts.isExportDeclaration(statement) || !statement.moduleSpecifier,
    ).length

const refusals = (code: string, options: ts.CompilerOptions) => {
  const file = "/sample.ts"
  const host = ts.createCompilerHost(options)
  const readFile = host.readFile
  host.fileExists = (name) => name === file || ts.sys.fileExists(name)
  host.readFile = (name) => (name === file ? code : readFile(name))
  const program = ts.createProgram([file], { ...options, noEmit: true }, host)
  return [
    ...program.getSyntacticDiagnostics(),
    ...program.getSemanticDiagnostics(),
  ]
    .filter((diagnostic) => diagnostic.file?.fileName === file)
    .map((diagnostic) => diagnostic.code)
}

describe("the TypeScript config", () => {
  test("refuses an enum, so a set of values is an object literal with as const or a union of string literals", () => {
    expect(
      repoOptions().erasableSyntaxOnly,
      "tsconfig.json sets erasableSyntaxOnly, which refuses enum and the other syntax Node's type stripping can't run: write a set of values as an object literal with as const, or a union of string literals",
    ).toBe(true)
  })

  test("a sample the option must flag: an enum, and not an object literal with as const", () => {
    const options = { ...repoOptions(), erasableSyntaxOnly: true }
    expect(
      refusals('export enum Size { Small = "small" }\n', options),
    ).toContain(1294)
    expect(
      refusals('export const SIZE = { small: "small" } as const\n', options),
    ).toEqual([])
  })

  test("checks every module of the package scripts: a .mjs beside a .d.mts of its name only re-exports", () => {
    const checked = new Set(repoConfig().fileNames.map((file) => resolve(file)))
    const unchecked = globSync("packages/opui/bin/*.mjs")
      .toSorted()
      .filter((file) => !checked.has(resolve(file)))
    expect(unchecked.length).toBeGreaterThan(0)
    expect(
      unchecked.filter((file) => codeBesideExports(readFileSync(file, "utf8"))),
      "TypeScript leaves a .mjs out of the project when a .d.mts of the same name sits beside it, so its code goes unchecked and its declaration can drift: move the code to a module of its own, re-export it from the entry, and type-test the declaration against it, as check-theme.mjs, check-html.mjs and regroup-tokens.mjs are",
    ).toEqual([])
  })

  test("a sample the re-export rule must flag: code in the entry, and not a re-export", () => {
    expect(
      codeBesideExports(
        'export { checkTheme } from "./check-theme.mjs"\nexport function checkHtml(html) {}\n',
      ),
    ).toBe(1)
    expect(
      codeBesideExports(
        'export { checkHtml } from "./check-html.mjs"\nexport { checkTheme } from "./check-theme.mjs"\n',
      ),
    ).toBe(0)
  })
})
