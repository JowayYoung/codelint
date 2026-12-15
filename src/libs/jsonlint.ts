import type { LintContext, LintProblem, LintResult } from "../core/types";
import { PROBLEM_TEXT } from "../langs";
import { readTextFile, writeTextFile } from "../utils/fs";
import { formatJson } from "../utils/json";

// JSONlint 校验，字段字母升序 + tab 缩进，含注释的文件只做语法校验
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
			message: PROBLEM_TEXT.formatJson,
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