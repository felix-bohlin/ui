import { parseFragment, serialize } from "parse5"

const html =
  "<select><button><selectedcontent></selectedcontent></button><div><option>a</option></div></select>"
console.log(`input:  ${html}`)
console.log(`output: ${serialize(parseFragment(html))}`)
console.log("expected the output to match the input")
