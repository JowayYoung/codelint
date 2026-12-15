import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		coverage: {
			include: ["src/**/*.ts"],
			provider: "v8",
			reporter: ["html", "text"]
		},
		include: ["test/**/*.test.ts"]
	}
});