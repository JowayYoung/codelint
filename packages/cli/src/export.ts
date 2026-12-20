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
} from "@codelint/api";
export { eslintConfig, markdownlintConfig, prettierConfig, stylelintConfig } from "@codelint/api";
export { runCodelint, runCodelintText, runLinters } from "@codelint/api";