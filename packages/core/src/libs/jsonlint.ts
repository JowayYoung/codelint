import type { LinterContext, LinterResult, LintProblem, TextLintOptions, TextLintResult } from "../base";
import { keepsFieldOrder } from "../base";
import { formatJson, readTextFile, writeTextFile } from "../utils";

function runJsonlintText(options: TextLintOptions): TextLintResult {
	const result = formatJson(options.text, {
		allowTrailingComma: options.filePath.endsWith(".jsonc"),
		sort: !keepsFieldOrder(options.filePath)
	});
	const changed = result.content !== options.text;
	const fixed = changed && (options.fix ?? true);
	const problems: LintProblem[] = [];
	if (!fixed) {
		for (const error of result.errors) {
			problems.push({
				column: error.column,
				filePath: options.filePath,
				fixable: changed,
				line: error.line,
				message: error.message,
				rule: "syntax",
				severity: "error"
			});
		}
	}
	return {
		content: fixed ? result.content : options.text,
		fixed,
		needsFix: changed,
		problems
	};
}

function runJsonlint(context: LinterContext): LinterResult {
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	for (const file of context.files) {
		const text = readTextFile(file);
		const result = runJsonlintText({ cwd: context.cwd, filePath: file, text });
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

export { runJsonlint, runJsonlintText };