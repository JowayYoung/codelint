const LINTER_NAMES = ["eslint", "htmllint", "jsonlint", "markdownlint", "prettier", "stylelint", "yamllint"] as const;

type LinterName = typeof LINTER_NAMES[number];

const CONFIG_NAMES = [
	"codelint.config.ts",
	"codelint.config.mts",
	"codelint.config.cts",
	"codelint.config.js",
	"codelint.config.mjs",
	"codelint.config.cjs",
	"codelint.config.json",
	"codelint.config.yaml",
	"codelint.config.yml"
] as const;

export type { LinterName };
export { CONFIG_NAMES, LINTER_NAMES };