import type { LintError } from "markdownlint";
import { markdownlintConfig } from "@yangzw/codelint-config";
import { applyFixes } from "markdownlint";
import { lint } from "markdownlint/promise";

import type { LinterContext, LinterResult, LintProblem, TextLintOptions, TextLintResult } from "../base";
import { readTextFile, stripTrailingNewlines, writeTextFile } from "../utils";

interface MarkdownContentResult {
	content: string
	needsFix: boolean
	problems: LintProblem[]
}

interface MarkdownLinterConfig {
	config: typeof markdownlintConfig
	handleRuleFailures: boolean
	strings: Record<string, string>
}

const MAX_FIX_ROUNDS = 5;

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

async function lintErrors(strings: Record<string, string>): Promise<Record<string, LintError[]>> {
	const options: MarkdownLinterConfig = {
		config: markdownlintConfig,
		handleRuleFailures: true,
		strings
	};
	return await lint(options);
}

async function runContents(contents: Record<string, string>, fix: boolean): Promise<Map<string, MarkdownContentResult>> {
	const output = new Map<string, MarkdownContentResult>();
	const errorsMap = { ...await lintErrors(contents) };
	const current = { ...contents };
	if (fix) {
		for (let round = 0; round < MAX_FIX_ROUNDS; round++) {
			const changed: Record<string, string> = {};
			for (const [file, errors] of Object.entries(errorsMap)) {
				const base = current[file] ?? contents[file];
				const next = stripTrailingNewlines(applyFixes(base, errors));
				if (next !== base) {
					current[file] = next;
					changed[file] = next;
				}
			}
			if (Object.keys(changed).length === 0) {
				break;
			}
			const rechecked = await lintErrors(changed);
			for (const [file, errors] of Object.entries(rechecked)) {
				errorsMap[file] = errors;
			}
		}
	}
	for (const file of Object.keys(contents)) {
		const problems = toProblems(errorsMap[file] ?? [], file);
		const content = fix ? current[file] : contents[file];
		output.set(file, {
			content,
			needsFix: fix ? content !== contents[file] : problems.some(problem => problem.fixable),
			problems
		});
	}
	return output;
}

async function runMarkdownlint(context: LinterContext): Promise<LinterResult> {
	const contents: Record<string, string> = {};
	for (const file of context.files) {
		contents[file] = readTextFile(file);
	}
	const output = await runContents(contents, true);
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

async function runMarkdownlintText(options: TextLintOptions): Promise<TextLintResult> {
	const output = await runContents({ [options.filePath]: options.text }, options.fix ?? true);
	const result = output.get(options.filePath);
	const content = result?.content ?? options.text;
	return {
		content,
		fixed: content !== options.text,
		needsFix: result?.needsFix ?? false,
		problems: result?.problems ?? []
	};
}

export { runMarkdownlint, runMarkdownlintText };