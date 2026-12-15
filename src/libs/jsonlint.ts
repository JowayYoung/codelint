import type { LintContext, LintProblem, LintResult } from "../core";
import { formatJson, readTextFile, writeTextFile } from "../utils";

export function lintJsonlint(context: LintContext): LintResult {
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	for (const file of context.files) {
		const text = readTextFile(file);
		const result = formatJson(text);
		for (const error of result.errors) {
			problems.push({
				column: error.column,
				filePath: file,
				line: error.line,
				message: error.message,
				rule: "syntax",
				severity: "error"
			});
		}
		if (result.errors.length > 0) {
			continue;
		}
		if (result.hasComment || result.content === text) {
			continue;
		}
		writeTextFile(file, result.content);
		fixedCount++;
	}
	const errorCount = problems.filter(problem => problem.severity === "error").length;
	return {
		errorCount,
		fixedCount,
		problems,
		warningCount: problems.length - errorCount
	};
}