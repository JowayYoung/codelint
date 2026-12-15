import { defineConfig } from "tsup";

export default defineConfig({
	clean: true,
	dts: true,
	entry: {
		export: "src/export.ts",
		index: "src/index.ts"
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