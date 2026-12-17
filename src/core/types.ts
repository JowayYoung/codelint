type LinterName = "eslint" | "htmllint" | "jsonlint" | "markdownlint" | "prettier" | "stylelint" | "yamllint";

type LintSeverity = "error" | "warning";

interface CodelintLinterConfig {
	enable?: boolean
	ignores?: string[]
}

interface CodelintConfig {
	eslint?: CodelintLinterConfig
	htmllint?: CodelintLinterConfig
	jsonlint?: CodelintLinterConfig
	markdownlint?: CodelintLinterConfig
	prettier?: CodelintLinterConfig
	stylelint?: CodelintLinterConfig
	yamllint?: CodelintLinterConfig
}

interface ResolvedLinterConfig {
	enable: boolean
	ignores: string[]
}

type ResolvedCodelintConfig = Record<LinterName, ResolvedLinterConfig>;

interface LintProblem {
	column: number
	endColumn?: number
	endLine?: number
	filePath: string
	fixable?: boolean
	line: number
	linter?: LinterName
	message: string
	rule: string
	severity: LintSeverity
}

interface LintContext {
	cwd: string
	files: string[]
}

interface LintResult {
	errorCount: number
	fixedCount: number
	problems: LintProblem[]
	warningCount: number
}

interface RunCodelintOptions {
	configPath?: string
	cwd?: string
	files?: string[]
	linters?: LinterName[]
}

interface CodelintResult {
	errorCount: number
	fixedCount: number
	problems: LintProblem[]
	warningCount: number
}

interface TextLintOptions {
	config?: ResolvedCodelintConfig
	cwd: string
	filePath: string
	fix?: boolean
	linters?: LinterName[]
	text: string
}

interface TextLintResult {
	content: string
	fixed: boolean
	problems: LintProblem[]
}

export type {
	CodelintConfig,
	CodelintLinterConfig,
	CodelintResult,
	LintContext,
	LinterName,
	LintProblem,
	LintResult,
	LintSeverity,
	ResolvedCodelintConfig,
	ResolvedLinterConfig,
	RunCodelintOptions,
	TextLintOptions,
	TextLintResult
};