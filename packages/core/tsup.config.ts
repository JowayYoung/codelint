import { defineConfig } from "tsup";

export default defineConfig({
	clean: true,
	dts: true,
	entry: {
		index: "src/index.ts",
		langs: "src/langs/index.ts",
		light: "src/light.ts"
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