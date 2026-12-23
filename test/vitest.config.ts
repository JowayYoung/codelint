import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		hookTimeout: 60000,
		include: ["**/*.test.ts"],
		name: "codelint-test",
		testTimeout: 60000
	}
});