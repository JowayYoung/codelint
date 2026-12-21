import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		hookTimeout: 60000,
		include: ["test/**/*.test.ts"],
		name: "@codelint/config",
		testTimeout: 60000
	}
});