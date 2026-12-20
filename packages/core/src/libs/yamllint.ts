import type { LinterContext, LinterResult, LintProblem, TextLintOptions, TextLintResult } from "../base";
import { formatYaml, readTextFile, writeTextFile } from "../utils";

async function runYamllintText(options: TextLintOptions): Promise<TextLintResult> {
	const fix = options.fix ?? true;
	const result = await formatYaml(options.text, { format: fix });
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
	for (const warning of result.warnings) {
		problems.push({
			column: warning.column,
			filePath: options.filePath,
			line: warning.line,
			message: warning.message,
			rule: "syntax",
			severity: "warning"
		});
	}
	const fixable = result.errors.length === 0 && result.content !== options.text;
	const fixed = fixable && fix;
	return {
		content: fixed ? result.content : options.text,
		fixed,
		needsFix: fix ? fixable : undefined,
		problems
	};
}

async function runYamllint(context: LinterContext): Promise<LinterResult> {
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	for (const file of context.files) {
		const text = readTextFile(file);
		const result = await runYamllintText({ cwd: context.cwd, filePath: file, text });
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

export { runYamllint, runYamllintText };