import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

const fromRepo = (file: string) => import(pathToFileURL(resolve(file)).href)

export const compiler = async () =>
  (await fromRepo(
    "scripts/build-components.mjs",
  )) as typeof import("../../../scripts/build-components.mjs")

export const meaning = async () =>
  (await fromRepo(
    "scripts/component-meaning.ts",
  )) as typeof import("../../../scripts/component-meaning.ts")

export const modelKinds = async () =>
  Object.keys(
    (
      (await fromRepo(
        "scripts/component-models.ts",
      )) as typeof import("../../../scripts/component-models.ts")
    ).MODEL_KINDS,
  )
