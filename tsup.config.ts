import { defineConfig } from "tsup";

export default defineConfig([
	{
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
	},
	{
		clean: true,
		entry: {
			extension: "src/vscode/index.ts"
		},
		external: [
			"vscode"
		],
		format: [
			"esm"
		],
		minify: true,
		outDir: "dist-vscode",
		platform: "node",
		sourcemap: true,
		target: "node20",
		treeshake: true
	}
]);