import nunjucks from "nunjucks"

const env = new nunjucks.Environment(null, { autoescape: true })
const card =
  '{% macro card() %}{% set label = "card" %}<p>{{ caller() }}</p>{% endmacro %}'
const page =
  '{% macro page() %}{% set label = "page" %}{% call card() %}{{ label }}{% endcall %}{% endmacro %}'
console.log(
  `${env.renderString(`${card}${page}{{ page() }}`, {})} (expected <p>page</p>)`,
)
