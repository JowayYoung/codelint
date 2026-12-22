export type {
	CodelintConfig,
	CodelintLinterConfig,
	CodelintResult,
	LinterName,
	LinterResult,
	LintProblem,
	RunCodelintOptions,
	TextLintOptions,
	TextLintResult
} from "@yangzw/codelint-api";
export { eslintConfig, markdownlintConfig, prettierConfig, stylelintConfig } from "@yangzw/codelint-api";
export { runCodelint, runCodelintText, runLinters } from "@yangzw/codelint-api";