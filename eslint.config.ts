import type { Linter } from "eslint";

import eslintConfig from "./src/configs/eslint.ts";

export default [
	...eslintConfig,
	{
		ignores: [
			"coverage/**",
			"dist/**"
		]
	}
] satisfies Linter.Config[];