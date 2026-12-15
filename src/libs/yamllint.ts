import type { LintContext, LintProblem, LintResult } from "../core/types";
import { PROBLEM_TEXT } from "../langs";
import { readTextFile, writeTextFile } from "../utils/fs";
import { formatYaml } from "../utils/yaml";

// Yamllint 校验，字段字母升序 + 两个空格缩进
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
		if (context.fix) {
			writeTextFile(file, result.content);
			fixedCount++;
			continue;
		}
		problems.push({
			column: 1,
			filePath: file,
			fixable: true,
			line: 1,
			message: PROBLEM_TEXT.formatYaml,
			rule: "format",
			severity: "error"
		});
	}
	const errorCount = problems.filter(problem => problem.severity === "error").length;
	return {
		errorCount,
		fixed: fixedCount > 0,
		fixedCount,
		problems,
		warningCount: problems.length - errorCount
	};
}