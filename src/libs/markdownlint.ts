import type { LintContext, LintProblem, LintResult } from "../core/types";
import { applyFixes } from "markdownlint";
import { lint } from "markdownlint/promise";
import markdownlintConfig from "../configs/markdownlint";
import { PROBLEM_TEXT } from "../langs";
import { readTextFile, writeTextFile } from "../utils/fs";

// 去掉文件末尾的空行，文件以最后一个字符结尾
function trimEndNewlines(text: string): string {
	return text.replace(/[\r\n]+$/, "");
}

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
			const fixed = trimEndNewlines(applyFixes(contents[file], errors));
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
	} else {
		// 校验模式下把末尾空行作为可修复的格式问题报出
		for (const [file, text] of Object.entries(contents)) {
			if (trimEndNewlines(text) !== text) {
				problems.push({
					column: 1,
					filePath: file,
					fixable: true,
					line: 1,
					message: PROBLEM_TEXT.formatMarkdown,
					rule: "format",
					severity: "error"
				});
			}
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