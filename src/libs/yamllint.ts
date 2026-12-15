import type { LintContext, LintProblem, LintResult } from "../core";
import { formatYaml, readTextFile, writeTextFile } from "../utils";

export async function lintYamllint(context: LintContext): Promise<LintResult> {
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	for (const file of context.files) {
		const text = readTextFile(file);
		const result = await formatYaml(text);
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
		for (const warning of result.warnings) {
			problems.push({
				column: warning.column,
				filePath: file,
				line: warning.line,
				message: warning.message,
				rule: "syntax",
				severity: "warning"
			});
		}
		if (result.errors.length > 0 || result.content === text) {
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