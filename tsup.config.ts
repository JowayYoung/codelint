import { defineConfig } from "tsup";

export default defineConfig({
	clean: true,
	dts: true,
	entry: {
		eslint: "src/configs/eslint.ts",
		export: "src/export.ts",
		index: "src/index.ts",
		stylelint: "src/configs/stylelint.ts"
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