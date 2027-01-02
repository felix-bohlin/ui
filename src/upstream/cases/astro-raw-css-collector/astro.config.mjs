import { defineConfig } from "astro/config"

export default defineConfig({
  vite: {
    plugins: [
      {
        name: "log-compiled-files",
        transform(_code, id) {
          const file = id.match(/\/src\/((?:components|styles)\/[^?]+)$/)?.[1]
          if (file) console.log(`compiled as a module: ${file}`)
        },
      },
    ],
  },
})
