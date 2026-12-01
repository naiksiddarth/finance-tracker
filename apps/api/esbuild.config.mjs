import { rmSync } from "node:fs"
import { build } from "esbuild"

rmSync("dist", { recursive: true, force: true })

await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  sourcemap: true,
  tsconfig: "tsconfig.json",
  outfile: "dist/index.js",
  plugins: [
    {
      name: "externalize-third-party",
      setup(pluginBuild) {
        pluginBuild.onResolve({ filter: /^[^./]/ }, (args) => {
          // Bundle internal workspace packages so dist/index.js contains no .ts imports
          if (args.path.startsWith("@finance-tracker/")) {
            return null
          }

          return { path: args.path, external: true }
        })
      },
    },
  ],
})
