import type { LintContext, LintProblem, LintResult, TextLintOptions, TextLintResult } from "../base";
import type { HtmlError } from "../utils";
import { formatHtml, readTextFile, writeTextFile } from "../utils";

function toProblems(errors: HtmlError[], filePath: string): LintProblem[] {
	return errors.map(error => ({
		column: error.column,
		filePath,
		line: error.line,
		message: error.message,
		rule: error.rule,
		severity: "error"
	}));
}

function lintHtmlText(options: TextLintOptions): TextLintResult {
	const result = formatHtml(options.text);
	const problems = toProblems(result.errors, options.filePath);
	const fixable = result.errors.length === 0 && result.content !== options.text;
	const fixed = fixable && (options.fix ?? true);
	return {
		content: fixed ? result.content : options.text,
		fixed,
		needsFix: fixable,
		problems
	};
}

function lintHtml(context: LintContext): LintResult {
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	for (const file of context.files) {
		const text = readTextFile(file);
		const result = lintHtmlText({ cwd: context.cwd, filePath: file, text });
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

export { lintHtml, lintHtmlText };