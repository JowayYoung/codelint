import type { LintResult as StylelintResult } from "stylelint";
import { join } from "node:path";
import Stylelint from "stylelint";

import type { LintContext, LintProblem, LintResult, TextLintOptions, TextLintResult } from "../core";
import { stylelintConfig } from "../configs";

const DISABLED_IGNORE_FILE = "__easy_codelint_no_ignore__";

function getIgnorePath(cwd: string): string {
	return join(cwd, DISABLED_IGNORE_FILE);
}

function toProblems(item: StylelintResult, filePath: string): LintProblem[] {
	const problems: LintProblem[] = [];
	for (const warning of item.warnings) {
		problems.push({
			column: warning.column ?? 1,
			endColumn: warning.endColumn,
			endLine: warning.endLine,
			filePath,
			fixable: Boolean(warning.fix),
			line: warning.line ?? 1,
			message: warning.text,
			rule: warning.rule,
			severity: warning.severity === "error" ? "error" : "warning"
		});
	}
	for (const parseError of item.parseErrors) {
		problems.push({
			column: parseError.column ?? 1,
			endColumn: parseError.endColumn,
			endLine: parseError.endLine,
			filePath,
			line: parseError.line ?? 1,
			message: parseError.text,
			rule: "parse-error",
			severity: "error"
		});
	}
	for (const invalid of item.invalidOptionWarnings) {
		problems.push({
			column: 1,
			filePath,
			line: 1,
			message: invalid.text,
			rule: "invalid-option",
			severity: "error"
		});
	}
	return problems;
}

async function lintStylelint(context: LintContext): Promise<LintResult> {
	const result = await Stylelint.lint({
		config: stylelintConfig,
		cwd: context.cwd,
		files: context.files,
		fix: true,
		ignorePath: getIgnorePath(context.cwd)
	});
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	for (const item of result.results) {
		if (item.autofixed) {
			fixedCount++;
		}
		problems.push(...toProblems(item, item.source ?? ""));
	}
	const errorCount = problems.filter(problem => problem.severity === "error").length;
	return {
		errorCount,
		fixedCount,
		problems,
		warningCount: problems.length - errorCount
	};
}

async function lintStylelintText(options: TextLintOptions): Promise<TextLintResult> {
	const fix = options.fix ?? true;
	const result = await Stylelint.lint({
		code: options.text,
		codeFilename: options.filePath,
		computeEditInfo: !fix,
		config: stylelintConfig,
		cwd: options.cwd,
		fix,
		ignorePath: getIgnorePath(options.cwd)
	});
	const item = result.results[0];
	if (!item || item.ignored) {
		return { content: options.text, fixed: false, problems: [] };
	}
	const content = result.code ?? options.text;
	return {
		content,
		fixed: content !== options.text,
		problems: toProblems(item, options.filePath)
	};
}

export { lintStylelint, lintStylelintText };