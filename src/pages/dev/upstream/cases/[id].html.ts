import type { APIRoute, GetStaticPaths } from "astro"
import { pageCase, upstreamBugs } from "../../../../upstream/index"
import { testPagesEnabled } from "../../../../utils/test-pages"

export const getStaticPaths = (() =>
  testPagesEnabled()
    ? upstreamBugs.flatMap(({ id }) => {
        const page = pageCase(id)
        return page ? [{ params: { id }, props: { body: page.code } }] : []
      })
    : []) satisfies GetStaticPaths

export const GET: APIRoute<{ body: string }> = ({ props }) =>
  new Response(props.body, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  })
