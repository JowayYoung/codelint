import type { LintContext, LintProblem, LintResult } from "../core/types";
import { applyFixes } from "markdownlint";
import { lint } from "markdownlint/promise";
import markdownlintConfig from "../configs/markdownlint";
import { readTextFile, writeTextFile } from "../utils/fs";

// Markdownlint 校验，规则集强制内置
export async function lintMarkdownlint(context: LintContext): Promise<LintResult> {
	const contents: Record<string, string> = {};
	for (const file of context.files) {
		contents[file] = readTextFile(file);
	}
	let results = await lint({
		config: markdownlintConfig,
		handleRuleFailures: true,
		strings: contents
	});
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	if (context.fix) {
		const fixedContents: Record<string, string> = {};
		for (const [file, errors] of Object.entries(results)) {
			const fixed = applyFixes(contents[file], errors);
			if (fixed !== contents[file]) {
				writeTextFile(file, fixed);
				fixedContents[file] = fixed;
				fixedCount++;
			}
		}
		if (fixedCount > 0) {
			results = await lint({
				config: markdownlintConfig,
				handleRuleFailures: true,
				strings: fixedContents
			});
		}
	}
	for (const [file, errors] of Object.entries(results)) {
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
		fixed: fixedCount > 0,
		fixedCount,
		problems,
		warningCount: problems.length - errorCount
	};
}