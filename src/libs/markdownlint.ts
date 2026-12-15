import { applyFixes } from "markdownlint";
import { lint } from "markdownlint/promise";

import type { LintContext, LintProblem, LintResult } from "../core";
import { markdownlintConfig } from "../configs";
import { readTextFile, writeTextFile } from "../utils";

function trimEndNewlines(text: string): string {
	return text.replace(/[\r\n]+$/, "");
}

export async function lintMarkdownlint(context: LintContext): Promise<LintResult> {
	const contents: Record<string, string> = {};
	for (const file of context.files) {
		contents[file] = readTextFile(file);
	}
	const results = await lint({
		config: markdownlintConfig,
		handleRuleFailures: true,
		strings: contents
	});
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	const fixedContents: Record<string, string> = {};
	for (const [file, errors] of Object.entries(results)) {
		const fixed = trimEndNewlines(applyFixes(contents[file], errors));
		if (fixed === contents[file]) {
			continue;
		}
		writeTextFile(file, fixed);
		fixedContents[file] = fixed;
		fixedCount++;
	}
	const rechecked = fixedCount > 0
		? await lint({
			config: markdownlintConfig,
			handleRuleFailures: true,
			strings: fixedContents
		})
		: {};
	for (const [file, errors] of Object.entries({ ...results, ...rechecked })) {
		for (const error of errors) {
			problems.push({
				column: error.errorRange?.[0] ?? 1,
				filePath: file,
				fixable: Boolean(error.fixInfo),
				line: error.lineNumber ?? 1,
				message: error.errorDetail ?? error.ruleDescription,
				rule: error.ruleNames[0] ?? "markdownlint",
				severity: error.severity === "error" ? "error" : "warning"
			});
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