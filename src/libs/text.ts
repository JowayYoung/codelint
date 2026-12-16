import { relative, sep } from "node:path";
import Ignore from "ignore";

import type { LinterName, LintProblem, TextLintOptions, TextLintResult } from "../core";
import { getLinterIgnores, isLinterFile } from "../core";
import { defaultCodelintConfig } from "../utils";
import { lintEslintText } from "./eslint";
import { lintJsonlintText } from "./jsonlint";
import { lintMarkdownlintText } from "./markdownlint";
import { lintStylelintText } from "./stylelint";
import { lintYamllintText } from "./yamllint";

const LINTER_ORDER: LinterName[] = ["eslint", "stylelint", "markdownlint", "jsonlint", "yamllint"];

const TEXT_RUNNERS: Record<LinterName, (options: TextLintOptions) => TextLintResult | Promise<TextLintResult>> = {
	eslint: lintEslintText,
	jsonlint: lintJsonlintText,
	markdownlint: lintMarkdownlintText,
	stylelint: lintStylelintText,
	yamllint: lintYamllintText
};

function isIgnored(name: LinterName, filePath: string, userIgnores: string[], cwd: string): boolean {
	const relativePath = relative(cwd, filePath).split(sep)
		.join("/");
	if (relativePath.startsWith("..")) {
		return false;
	}
	return Ignore().add(getLinterIgnores(name, userIgnores))
		.ignores(relativePath);
}

async function runCodelintText(options: TextLintOptions): Promise<TextLintResult> {
	const config = options.config ?? defaultCodelintConfig();
	const names = options.linters ?? LINTER_ORDER;
	const problems: LintProblem[] = [];
	let content = options.text;
	let fixed = false;
	for (const name of names) {
		if (!config[name].enable) {
			continue;
		}
		if (!isLinterFile(name, options.filePath)) {
			continue;
		}
		if (isIgnored(name, options.filePath, config[name].ignores, options.cwd)) {
			continue;
		}
		const result = await TEXT_RUNNERS[name]({ ...options, text: content });
		problems.push(...result.problems.map(problem => ({ ...problem, linter: name })));
		if (result.fixed) {
			content = result.content;
			fixed = true;
		}
	}
	return {
		content,
		fixed,
		problems
	};
}

export { runCodelintText };