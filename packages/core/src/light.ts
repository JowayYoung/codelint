export type { LinterName, LintProblem, LintSeverity } from "./base/types";
export type { TrailingOptions, TrailingRegion } from "./utils/trailing";
export { getLinterNamesForFile, isFormatTarget, isLinterFile, isLockFile, isPrettierFile, isPrettierScope, keepsFieldOrder, LINTER_NAMES } from "./base/match";
export { findTrailingRegions, trimRegions, trimTrailingSpaces } from "./utils/trailing";