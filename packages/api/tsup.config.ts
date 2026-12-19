import { defineConfig } from "tsup";

export default defineConfig({
	clean: true,
	dts: true,
	entry: {
		deploy: "src/deploy.ts",
		index: "src/index.ts",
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