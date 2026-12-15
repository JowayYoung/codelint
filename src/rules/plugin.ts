import type { ESLint } from "eslint";

import { aggregateExportsRule } from "./aggregate-exports";
import { noBlankLinesInFunctionRule } from "./no-blank-lines-in-function";
import { noCommentsRule } from "./no-comments";
import { sortExportsRule } from "./sort-exports";
import { sortImportsRule } from "./sort-imports";

const codelintPlugin = {
	meta: {
		name: "eslint-plugin-codelint",
		version: "1.0.0"
	},
	rules: {
		"aggregate-exports": aggregateExportsRule,
		"no-blank-lines-in-function": noBlankLinesInFunctionRule,
		"no-comments": noCommentsRule,
		"sort-exports": sortExportsRule,
		"sort-imports": sortImportsRule
	}
} as unknown as ESLint.Plugin;

export default codelintPlugin;