import type { APIRoute, GetStaticPaths } from "astro"

const files = import.meta.glob<string>(
  "../../../packages/opui/tokens/*.resolver.json",
  { eager: true, import: "default", query: "?raw" },
)

export const getStaticPaths = (() =>
  Object.entries(files).map(([file, body]) => ({
    params: { theme: file.split("/").at(-1)!.replace(".resolver.json", "") },
    props: { body },
  }))) satisfies GetStaticPaths

export const GET: APIRoute<{ body: string }> = ({ props }) =>
  new Response(props.body, {
    headers: { "Content-Type": "application/json" },
  })
