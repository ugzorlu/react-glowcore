import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { resolve } from "path"
import dts from "vite-plugin-dts"

export default defineConfig({
	plugins: [react(), dts({ insertTypesEntry: true, rollupTypes: false })],
	build: {
		lib: {
			entry: resolve(__dirname, "src/index.ts"),
			name: "ReactGlowcore",
			formats: ["es"], // ✅ ESM only (tree-shaking friendly)
			fileName: (format) => `react-glowcore.${format}.js`,
		},

		rollupOptions: {
			external: ["react", "react-dom"], // Do not bundle react and react-dom

			output: {
				// ✅ Critical for tree-shaking
				preserveModules: true,
				preserveModulesRoot: "src",

				// ✅ Clean file structure
				entryFileNames: "[name].js",
				assetFileNames: "[name][extname]",

				globals: {
					react: "React",
					"react-dom": "ReactDOM",
				},
			},
		},

		// ✅ Smaller bundles
		minify: "esbuild",

		sourcemap: true,
		emptyOutDir: true,
		target: "esnext",
	},
})
