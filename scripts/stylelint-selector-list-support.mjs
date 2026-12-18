import stylelint from "stylelint"
import { featureIds, featureOf } from "../packages/opui/scripts/features.mjs"

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint

const ruleName = "opui/selector-list-support"

const messages = ruleMessages(ruleName, {
  rejected: (selector, needs, other) =>
    `Expected "${selector}" in a rule of its own: it needs ${needs}, which not every engine parses, and "${other}" in the same list doesn't. An engine that can't parse one selector of a list drops the whole rule, so "${other}" loses it too`,
})

const FORGIVING = /:(?:is|where)\(/g

export const outsideForgiving = (selector) => {
  let kept = ""
  let at = 0
  for (const match of selector.matchAll(FORGIVING)) {
    if (match.index < at) continue
    kept += selector.slice(at, match.index + match[0].length)
    let depth = 1
    let end = match.index + match[0].length
    while (end < selector.length && depth > 0) {
      if (selector[end] === "(") depth++
      if (selector[end] === ")") depth--
      end++
    }
    kept += ")"
    at = end
  }
  return kept + selector.slice(at)
}

export const needsOf = (selector) => {
  const kept = outsideForgiving(selector)
  return [
    ...featureIds(kept).filter(
      (id) => featureOf(id)?.status?.baseline === false,
    ),
    ...new Set(
      [...kept.matchAll(/::?(-(?:moz|webkit)-)/g)].map(([, prefix]) => prefix),
    ),
  ]
    .toSorted()
    .join(", ")
}

const rule = (primary) => (root, result) => {
  if (!validateOptions(result, ruleName, { actual: primary })) return

  root.walkRules((node) => {
    if (node.selectors.length < 2) return
    const needs = node.selectors.map((selector) => needsOf(selector))
    node.selectors.forEach((selector, index) => {
      const other = node.selectors.find((_, at) => needs[at] !== needs[index])
      if (!needs[index] || other === undefined) return
      report({
        message: messages.rejected,
        messageArgs: [selector, needs[index], other],
        node,
        result,
        ruleName,
        word: selector,
      })
    })
  })
}

rule.ruleName = ruleName
rule.messages = messages

export default createPlugin(ruleName, rule)
