export type { LinterName, LintProblem, LintSeverity, TrailingOptions, TrailingRegion } from "@yangzw/codelint-core/light";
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
} from "@yangzw/codelint-core/light";