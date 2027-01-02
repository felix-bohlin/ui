import type { APIRoute } from "astro"
import tokens from "@opui/tokens.json?raw"

export const GET: APIRoute = () =>
  new Response(tokens, {
    headers: { "Content-Type": "application/json" },
  })
