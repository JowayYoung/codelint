import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		hookTimeout: 60000,
		include: ["test/**/*.test.ts"],
		name: "@yangzw/codelint-cli",
		testTimeout: 60000
	}
});