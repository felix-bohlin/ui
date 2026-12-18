import type { Environment } from "nunjucks"
import { configure, type Options } from "./index"

type EleventyConfig = {
  amendLibrary: (name: "njk", amend: (env: Environment) => void) => void
  ignores: Set<string>
}

export default function opui(
  eleventyConfig: EleventyConfig,
  options?: Options,
) {
  for (const folder of [".agents", ".claude"]) {
    eleventyConfig.ignores.add(`${folder}/skills/opui/**`)
  }
  eleventyConfig.amendLibrary("njk", (env) => {
    configure(env, options)
  })
}
