import type { LintError } from "markdownlint";
import { applyFixes } from "markdownlint";
import { lint } from "markdownlint/promise";

import type { LintContext, LintProblem, LintResult, TextLintOptions, TextLintResult } from "../core";
import { markdownlintConfig } from "../configs";
import { readTextFile, writeTextFile } from "../utils";

interface MarkdownContentResult {
	content: string
	problems: LintProblem[]
}

function trimEndNewlines(text: string): string {
	return text.replace(/[\r\n]+$/, "");
}

function toProblems(errors: LintError[], filePath: string): LintProblem[] {
	return errors.map(error => ({
		column: error.errorRange?.[0] ?? 1,
		endColumn: error.errorRange ? error.errorRange[0] + error.errorRange[1] : undefined,
		endLine: error.lineNumber,
		filePath,
		fixable: Boolean(error.fixInfo),
		line: error.lineNumber ?? 1,
		message: error.errorDetail ?? error.ruleDescription,
		rule: error.ruleNames[0] ?? "markdownlint",
		severity: error.severity === "error" ? "error" : "warning"
	}));
}

async function lintContents(contents: Record<string, string>, fix: boolean): Promise<Map<string, MarkdownContentResult>> {
	const results = await lint({
		config: markdownlintConfig,
		handleRuleFailures: true,
		strings: contents
	});
	const output = new Map<string, MarkdownContentResult>();
	const fixedContents: Record<string, string> = {};
	for (const [file, errors] of Object.entries(results)) {
		const content = fix ? trimEndNewlines(applyFixes(contents[file], errors)) : contents[file];
		if (content !== contents[file]) {
			fixedContents[file] = content;
		}
		output.set(file, { content, problems: toProblems(errors, file) });
	}
	if (fix && Object.keys(fixedContents).length > 0) {
		const rechecked = await lint({
			config: markdownlintConfig,
			handleRuleFailures: true,
			strings: fixedContents
		});
		for (const [file, errors] of Object.entries(rechecked)) {
			output.set(file, { content: fixedContents[file], problems: toProblems(errors, file) });
		}
	}
	return output;
}

async function lintMarkdownlint(context: LintContext): Promise<LintResult> {
	const contents: Record<string, string> = {};
	for (const file of context.files) {
		contents[file] = readTextFile(file);
	}
	const output = await lintContents(contents, true);
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	for (const [file, result] of output) {
		if (result.content !== contents[file]) {
			writeTextFile(file, result.content);
			fixedCount++;
		}
		problems.push(...result.problems);
	}
	const errorCount = problems.filter(problem => problem.severity === "error").length;
	return {
		errorCount,
		fixedCount,
		problems,
		warningCount: problems.length - errorCount
	};
}

async function lintMarkdownlintText(options: TextLintOptions): Promise<TextLintResult> {
	const output = await lintContents({ [options.filePath]: options.text }, options.fix ?? true);
	const result = output.get(options.filePath);
	const content = result?.content ?? options.text;
	return {
		content,
		fixed: content !== options.text,
		problems: result?.problems ?? []
	};
}

export { lintMarkdownlint, lintMarkdownlintText };