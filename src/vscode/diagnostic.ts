import { Diagnostic, DiagnosticSeverity, Position, Range } from "vscode";

import type { LintProblem } from "../core";

function toDiagnostic(problem: LintProblem): Diagnostic {
	const startLine = Math.max(problem.line - 1, 0);
	const startColumn = Math.max(problem.column - 1, 0);
	const endLine = Math.max((problem.endLine ?? problem.line) - 1, startLine);
	const endColumn = Math.max((problem.endColumn ?? problem.column + 1) - 1, startColumn);
	const diagnostic = new Diagnostic(
		new Range(new Position(startLine, startColumn), new Position(endLine, endColumn)),
		problem.message,
		problem.severity === "error" ? DiagnosticSeverity.Error : DiagnosticSeverity.Warning
	);
	diagnostic.source = problem.linter ?? "easy-codelint";
	diagnostic.code = problem.rule;
	return diagnostic;
}

export { toDiagnostic };