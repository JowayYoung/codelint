export type {
	CodelintConfig,
	CodelintLinterConfig,
	CodelintResult,
	LinterName,
	LintProblem,
	LintResult,
	RunCodelintOptions,
	TextLintOptions,
	TextLintResult
} from "@codelint/api";
export { eslintConfig, markdownlintConfig, prettierConfig, stylelintConfig } from "@codelint/api";
export { runCodelint, runCodelintText, runLinters } from "@codelint/api";