import { defineConfig } from "tsup";

export default defineConfig({
	clean: true,
	entry: {
		extension: "src/index.ts",
		worker: "src/worker.ts"
	},
	external: [
		"vscode"
	],
	format: [
		"esm"
	],
	minify: true,
	outDir: "dist",
	platform: "node",
	sourcemap: true,
	target: "node20",
	treeshake: true
});