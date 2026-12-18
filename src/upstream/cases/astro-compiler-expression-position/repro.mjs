import { parse } from "@astrojs/compiler"

const source = "<p>{label}</p>\n"
const { ast } = await parse(source, { position: true })
const expression = ast.children[0].children[0]
const { offset } = expression.position.start
console.log(
  `the expression starts at offset ${offset}, at ${JSON.stringify(source[offset])} (expected offset 3, at "{")`,
)
