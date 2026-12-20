export type { LinterName, LintProblem, LintSeverity, TrailingOptions, TrailingRegion } from "@codelint/core/light";
export {
	findTrailingRegions,
	getLinterNamesForFile,
	isFormatTarget,
	isLinterFile,
	isLockFile,
	isPrettierFile,
	isPrettierScope,
	keepsFieldOrder,
	trimRegions,
	trimTrailingSpaces,
	LINTER_NAMES
} from "@codelint/core/light";