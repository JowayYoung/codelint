import { defineConfig } from "tsup";

export default defineConfig({
	clean: true,
	dts: true,
	entry: {
		ignores: "src/ignores.ts",
		index: "src/index.ts",
		names: "src/names.ts"
	},
	format: [
		"esm"
	],
	minify: true,
	sourcemap: true,
	splitting: false,
	target: "es2022",
	treeshake: true
});