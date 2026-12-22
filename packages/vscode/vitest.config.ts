import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		alias: {
			vscode: fileURLToPath(new URL("./test/stub/vscode.ts", import.meta.url))
		}
	},
	test: {
		hookTimeout: 60000,
		include: ["test/**/*.test.ts"],
		name: "@yangzw/codelint-vscode",
		testTimeout: 60000
	}
});