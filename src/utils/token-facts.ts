import type { builderTokens } from "../tokens/build.ts"
import json from "./theme-builder-tokens.json" with { type: "json" }

export const TOKEN_FACTS = json as ReturnType<typeof builderTokens>

export type TokenFacts = (typeof TOKEN_FACTS)[string]
