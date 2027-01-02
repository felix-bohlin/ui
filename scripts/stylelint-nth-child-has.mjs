import stylelint from "stylelint"

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint

const ruleName = "opui/nth-child-has"

const messages = ruleMessages(ruleName, {
  rejected: (word) =>
    `Unexpected ":has()" in the "of" list of "${word}": Chromium then restyles the whole page when any element changes. Match the siblings with "~" and ":has(~ ...)" instead`,
})

const NTH = /:nth-(?:last-)?child\(/g

const rule = (primary) => (root, result) => {
  if (!validateOptions(result, ruleName, { actual: primary })) return

  const check = (node, selector) => {
    for (const match of selector.matchAll(NTH)) {
      const start = match.index + match[0].length
      let depth = 1
      let end = start
      while (end < selector.length && depth > 0) {
        if (selector[end] === "(") depth++
        if (selector[end] === ")") depth--
        end++
      }
      if (!selector.slice(start, end).includes(":has(")) continue
      report({
        message: messages.rejected,
        messageArgs: [`${match[0]})`],
        node,
        result,
        ruleName,
        word: match[0],
      })
    }
  }

  root.walkRules((node) => check(node, node.selector))
  root.walkAtRules("scope", (node) => check(node, node.params))
}

rule.ruleName = ruleName
rule.messages = messages

export default createPlugin(ruleName, rule)
