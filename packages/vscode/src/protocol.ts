import type { LintProblem } from "@codelint/api/light";

interface LintRequest {
	filePath: string
	fix: boolean
	id: number
	root: string
	text: string
}

interface LintResponse {
	content?: string
	error?: string
	fixed?: boolean
	id: number
	needsFix?: boolean
	problems: LintProblem[]
}

export type { LintRequest, LintResponse };