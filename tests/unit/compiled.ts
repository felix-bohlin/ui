import { compileComponent } from "../../scripts/build-components.ts"
import type { MeaningOptions } from "../../scripts/component-meaning.ts"
import { HYDRATED_FRAMEWORK_IDS } from "../../src/utils/framework"

export const compilePorts = async (
  source: string,
  file: string,
  options: MeaningOptions = {},
) => {
  const { component, outputs, refused } = await compileComponent(source, file, {
    ...options,
    targets: HYDRATED_FRAMEWORK_IDS,
  })
  if (!component || refused.size === HYDRATED_FRAMEWORK_IDS.length)
    throw [...refused.values()][0]
  return { component, outputs, refused }
}
