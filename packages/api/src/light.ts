export type { LinterName, LintProblem, LintSeverity, TrailingOptions, TrailingRegion } from "@codelint/core/light";
export {
	findTrailingRegions,
	getLinterNamesForFile,
	getModifiedLineIndexes,
	isLinterFile,
	isPrettierFile,
	isPrettierScope,
	keepsFieldOrder,
	trimRegions,
	trimTrailingSpaces,
	LINTER_NAMES
} from "@codelint/core/light";