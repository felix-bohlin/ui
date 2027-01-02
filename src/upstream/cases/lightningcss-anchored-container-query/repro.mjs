import { transform } from "lightningcss"

try {
  const { code } = transform({
    code: Buffer.from(
      "@container anchored(fallback: flip-inline) { .a { translate: 0 4px } }",
    ),
    filename: "a.css",
  })
  console.log(`parsed: ${code}`)
} catch (error) {
  console.log(`rejected: ${error.message} (expected the rule parsed and kept)`)
}
