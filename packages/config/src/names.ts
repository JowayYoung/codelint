const LINTER_NAMES = ["eslint", "htmllint", "jsonlint", "markdownlint", "prettier", "stylelint", "yamllint"] as const;

type LinterName = typeof LINTER_NAMES[number];

const CONFIG_NAMES = [
	"codelint.config.ts",
	"codelint.config.js",
	"codelint.config.json",
	"codelint.config.yaml"
] as const;

export type { LinterName };
export { CONFIG_NAMES, LINTER_NAMES };