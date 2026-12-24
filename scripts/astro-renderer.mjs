import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { createExampleIdPlaceholders } from "./example-ids.mjs"

const root = fileURLToPath(new URL("..", import.meta.url))

const EXAMPLE_ASTRO_CONFIG = { compressHTML: false, logLevel: "error" }

export const createRenderer = async () => {
  const { getViteConfig } = await import("astro/config")
  const { createViteServer } = await import("vitest/node")
  const config = await getViteConfig(
    { logLevel: "error" },
    EXAMPLE_ASTRO_CONFIG,
  )({
    command: "serve",
    mode: "development",
  })
  const sources = new Map()
  const server = await createViteServer({
    ...config,
    plugins: [
      {
        enforce: "pre",
        load: (id) => sources.get(id),
        name: "opui-example-sources",
        resolveId: (id) =>
          sources.has(join(root, id)) ? join(root, id) : undefined,
      },
      ...config.plugins,
    ],
    appType: "custom",
    configFile: false,
    logLevel: "error",
    optimizeDeps: { noDiscovery: true },
    server: { hmr: false, middlewareMode: true, watch: null, ws: false },
  })
  const { experimental_AstroContainer } =
    await server.ssrLoadModule("astro/container")
  const container = await experimental_AstroContainer.create()
  const renderModule = async (id, options = {}) =>
    container.renderToString((await server.ssrLoadModule(id)).default, {
      locals: { $id: createExampleIdPlaceholders() },
      ...options,
    })
  const versions = new Map()
  const addSource = (file, source) => {
    const seen = versions.get(file) ?? []
    if (!seen.includes(source)) seen.push(source)
    versions.set(file, seen)
    const version = seen.indexOf(source)
    const id = version === 0 ? `/${file}` : `/${file}?source=${version}`
    sources.set(join(root, id), source)
    return id
  }
  return {
    close: () => server.close().catch(() => {}),
    loadModule: (id) => server.ssrLoadModule(id),
    loadSource: (file, source) => server.ssrLoadModule(addSource(file, source)),
    renderSource: (file, source, options) =>
      renderModule(addSource(file, source), options),
  }
}
