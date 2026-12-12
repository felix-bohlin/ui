import { transform } from "lightningcss"

const { code } = transform({
  code: Buffer.from(
    ".a { animation: fill linear both; animation-timeline: scroll(root) }",
  ),
  filename: "a.css",
  minify: true,
})
console.log(code.toString())
console.log(
  "expected the timeline kept as a longhand, as in .a{animation:linear both fill;animation-timeline:scroll(root)}",
)
