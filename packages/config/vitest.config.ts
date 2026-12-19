import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		hookTimeout: 30000,
		include: ["test/**/*.test.ts"],
		name: "@codelint/config",
		testTimeout: 30000
	}
});