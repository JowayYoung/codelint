export type { LinterName, LintProblem, LintSeverity } from "./base/types";
export type { TrailingOptions, TrailingRegion } from "./utils/trailing";
export { getLinterNamesForFile, isLinterFile, isPrettierFile, isPrettierScope, keepsFieldOrder, LINTER_NAMES } from "./base/match";
export { findTrailingRegions, getModifiedLineIndexes, trimRegions, trimTrailingSpaces } from "./utils/trailing";