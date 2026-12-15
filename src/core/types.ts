export type LinterName = "eslint" | "jsonlint" | "markdownlint" | "stylelint" | "yamllint";

export type LintSeverity = "error" | "warning";

export interface CodelintLinterConfig {
	enable?: boolean
	ignores?: string[]
}

export interface CodelintConfig {
	eslint?: CodelintLinterConfig
	jsonlint?: CodelintLinterConfig
	markdownlint?: CodelintLinterConfig
	stylelint?: CodelintLinterConfig
	yamllint?: CodelintLinterConfig
}

export interface ResolvedLinterConfig {
	enable: boolean
	ignores: string[]
}

export type ResolvedCodelintConfig = Record<LinterName, ResolvedLinterConfig>;

export interface LintProblem {
	column: number
	filePath: string
	fixable?: boolean
	line: number
	message: string
	rule: string
	severity: LintSeverity
}

export interface LintContext {
	cwd: string
	files: string[]
	fix: boolean
}

export interface LintResult {
	errorCount: number
	fixed: boolean
	fixedCount: number
	problems: LintProblem[]
	warningCount: number
}

export interface RunCodelintOptions {
	configPath?: string
	cwd?: string
	files?: string[]
	fix?: boolean
	linters?: LinterName[]
}

export interface CodelintResult {
	errorCount: number
	fixedCount: number
	problems: LintProblem[]
	warningCount: number
}