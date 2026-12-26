import type { Environment } from "nunjucks"
import { counter } from "../components/id"
import { configure, type Options } from "./index"

type EleventyConfig = {
  amendLibrary: (name: "njk", amend: (env: Environment) => void) => void
  ignores: Set<string>
  on: (event: "eleventy.before", listener: () => void) => void
}

export default function opui(
  eleventyConfig: EleventyConfig,
  options?: Options,
) {
  for (const folder of [".agents", ".claude"]) {
    eleventyConfig.ignores.add(`${folder}/skills/opui/**`)
  }
  let id = counter()
  eleventyConfig.on("eleventy.before", () => {
    id = counter()
  })
  eleventyConfig.amendLibrary("njk", (env) => {
    configure(env, { id: (prefix) => id(prefix), ...options })
  })
}
