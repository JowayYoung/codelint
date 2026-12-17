import type { LintContext, LintProblem, LintResult, TextLintOptions, TextLintResult } from "../core";
import { keepsFieldOrder } from "../core";
import { formatJson, readTextFile, writeTextFile } from "../utils";

function lintJsonlintText(options: TextLintOptions): TextLintResult {
	const result = formatJson(options.text, {
		allowTrailingComma: options.filePath.endsWith(".jsonc"),
		sort: !keepsFieldOrder(options.filePath)
	});
	const problems: LintProblem[] = [];
	for (const error of result.errors) {
		problems.push({
			column: error.column,
			filePath: options.filePath,
			line: error.line,
			message: error.message,
			rule: "syntax",
			severity: "error"
		});
	}
	const fixable = result.errors.length === 0 && result.content !== options.text;
	const fixed = fixable && (options.fix ?? true);
	return {
		content: fixed ? result.content : options.text,
		fixed,
		problems
	};
}

function lintJsonlint(context: LintContext): LintResult {
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	for (const file of context.files) {
		const text = readTextFile(file);
		const result = lintJsonlintText({ cwd: context.cwd, filePath: file, text });
		problems.push(...result.problems);
		if (result.fixed) {
			writeTextFile(file, result.content);
			fixedCount++;
		}
	}
	const errorCount = problems.filter(problem => problem.severity === "error").length;
	return {
		errorCount,
		fixedCount,
		problems,
		warningCount: problems.length - errorCount
	};
}

export { lintJsonlint, lintJsonlintText };