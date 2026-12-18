import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

const fromRepo = (file: string) => import(pathToFileURL(resolve(file)).href)

export const compiler = async () =>
  (await fromRepo(
    "scripts/build-components.mjs",
  )) as typeof import("../../../scripts/build-components.mjs")

export const meaning = async () =>
  (await fromRepo(
    "scripts/component-meaning.mjs",
  )) as typeof import("../../../scripts/component-meaning.mjs")

export const modelKinds = async () =>
  Object.keys(
    (
      (await fromRepo(
        "scripts/component-models.mjs",
      )) as typeof import("../../../scripts/component-models.mjs")
    ).MODEL_KINDS,
  )
