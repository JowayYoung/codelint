export type { ConfigFormat, DeployOptions, DeployResult } from "./deploy";
export type {
	CodelintConfig,
	CodelintLinterConfig,
	CodelintResult,
	LintContext,
	LinterName,
	LinterReport,
	LintProblem,
	LintResult,
	LintSeverity,
	ResolvedCodelintConfig,
	ResolvedLinterConfig,
	RunCodelintOptions,
	TextLintOptions,
	TextLintResult,
	TrailingOptions,
	TrailingRegion
} from "@codelint/core";
export { deployConfig } from "./deploy";
export { eslintConfig, markdownlintConfig, prettierConfig, stylelintConfig } from "@codelint/config";
export { LINTER_NAMES } from "@codelint/config/names";
export {
	clearEslintCache,
	defaultCodelintConfig,
	findConfigFile,
	findTrailingRegions,
	formatProblems,
	formatText,
	getLinterNamesForFile,
	isFormatTarget,
	isLinterFile,
	isPrettierFile,
	isPrettierScope,
	lintFormat,
	loadCodelintConfig,
	loadProjectConfig,
	reportLinter,
	reportSummary,
	resolveCodelintConfig,
	runCodelint,
	runCodelintText,
	runLinters,
	trimRegions,
	trimTrailingSpaces
} from "@codelint/core";