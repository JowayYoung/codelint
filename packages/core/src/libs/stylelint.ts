import type { LintResult as StylelintResult } from "stylelint";
import { join } from "node:path";
import { stylelintConfig } from "@yangzw/codelint-config";
import Stylelint from "stylelint";

import type { LinterContext, LinterResult, LintProblem, TextLintOptions, TextLintResult } from "../base";
import { readTextFileSafe, stripTrailingNewlines, writeTextFile } from "../utils";

const DISABLED_IGNORE_FILE = "__codelint_no_ignore__";

function getIgnorePath(cwd: string): string {
	return join(cwd, DISABLED_IGNORE_FILE);
}

function normalizeText(text: string): string {
	const stripped = stripTrailingNewlines(text);
	return stripped === "" ? "" : `${stripped}\n`;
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

async function runStylelint(context: LinterContext): Promise<LinterResult> {
	const originals = new Map<string, string | null>();
	for (const file of context.files) {
		originals.set(file, readTextFileSafe(file));
	}
	const result = await Stylelint.lint({
		config: stylelintConfig,
		cwd: context.cwd,
		files: context.files,
		fix: true,
		ignorePath: getIgnorePath(context.cwd)
	});
	const problems: LintProblem[] = [];
	for (const item of result.results) {
		const source = item.source;
		if (source && item.parseErrors.length === 0) {
			const current = readTextFileSafe(source);
			if (current !== null) {
				const content = stripTrailingNewlines(current);
				if (content !== current) {
					writeTextFile(source, content);
				}
			}
		}
		problems.push(...toProblems(item, source ?? ""));
	}
	let fixedCount = 0;
	for (const file of context.files) {
		const original = originals.get(file);
		if (original === null || original === undefined) {
			continue;
		}
		const current = readTextFileSafe(file);
		if (current !== null && current !== original) {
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

async function runStylelintText(options: TextLintOptions): Promise<TextLintResult> {
	const fix = options.fix ?? true;
	const result = await Stylelint.lint({
		code: normalizeText(options.text),
		codeFilename: options.filePath,
		computeEditInfo: !fix,
		config: stylelintConfig,
		cwd: options.cwd,
		fix,
		ignorePath: getIgnorePath(options.cwd)
	});
	const item = result.results[0];
	if (!item || item.ignored) {
		return { content: options.text, fixed: false, needsFix: false, problems: [] };
	}
	const content = result.code === undefined ? options.text : stripTrailingNewlines(result.code);
	const fixed = fix && content !== options.text;
	return {
		content: fixed ? content : options.text,
		fixed,
		needsFix: fix ? content !== options.text : item.warnings.some(warning => Boolean(warning.fix)),
		problems: toProblems(item, options.filePath)
	};
}

export { runStylelint, runStylelintText };