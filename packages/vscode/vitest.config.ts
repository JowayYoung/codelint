import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		alias: {
			vscode: fileURLToPath(new URL("./test/stub/vscode.ts", import.meta.url))
		}
	},
	test: {
		hookTimeout: 30000,
		include: ["test/**/*.test.ts"],
		name: "@codelint/vscode",
		testTimeout: 30000
	}
});