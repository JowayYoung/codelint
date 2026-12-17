import { relative, resolve, sep } from "node:path";
import Ignore from "ignore";

import type { LinterName, LintProblem, ResolvedCodelintConfig, TextLintOptions, TextLintResult } from "../core";
import { getLinterIgnores, getPrettierIgnores, isLinterFile, isOutsidePath, isPrettierScope, LINTER_ORDER } from "../core";
import { defaultCodelintConfig } from "../utils";
import { lintEslintText } from "./eslint";
import { lintHtmlText } from "./htmllint";
import { lintJsonlintText } from "./jsonlint";
import { lintMarkdownlintText } from "./markdownlint";
import { lintPrettierText } from "./prettier";
import { lintStylelintText } from "./stylelint";
import { lintYamllintText } from "./yamllint";

const TEXT_RUNNERS: Record<LinterName, (options: TextLintOptions) => TextLintResult | Promise<TextLintResult>> = {
	eslint: lintEslintText,
	htmllint: lintHtmlText,
	jsonlint: lintJsonlintText,
	markdownlint: lintMarkdownlintText,
	prettier: lintPrettierText,
	stylelint: lintStylelintText,
	yamllint: lintYamllintText
};

function getIgnores(name: LinterName, config: ResolvedCodelintConfig): string[] {
	return name === "prettier"
		? getPrettierIgnores(config)
		: getLinterIgnores(name, config[name].ignores);
}

const ignoreMatchers = new Map<string, ReturnType<typeof Ignore>>();

function getIgnoreMatcher(ignores: string[]): ReturnType<typeof Ignore> {
	const key = ignores.join("\n");
	let matcher = ignoreMatchers.get(key);
	if (!matcher) {
		matcher = Ignore().add(ignores);
		ignoreMatchers.set(key, matcher);
	}
	return matcher;
}

function isIgnored(filePath: string, ignores: string[], cwd: string): boolean {
	const relativePath = relative(cwd, filePath).split(sep)
		.join("/");
	return getIgnoreMatcher(ignores).ignores(relativePath);
}

function resolveInsideCwd(cwd: string, filePath: string): string {
	const absolute = resolve(cwd, filePath);
	if (isOutsidePath(relative(cwd, absolute))) {
		throw new Error(`filePath 必须位于 cwd 内：${filePath}`);
	}
	return absolute;
}

function supportsFile(name: LinterName, filePath: string): boolean {
	return name === "prettier" ? isPrettierScope(filePath) : isLinterFile(name, filePath);
}

async function runCodelintText(options: TextLintOptions): Promise<TextLintResult> {
	const config = options.config ?? defaultCodelintConfig();
	const names = options.linters ?? LINTER_ORDER;
	const filePath = resolveInsideCwd(options.cwd, options.filePath);
	const problems: LintProblem[] = [];
	let content = options.text;
	let fixed = false;
	for (const name of names) {
		if (!config[name].enable) {
			continue;
		}
		if (!supportsFile(name, filePath)) {
			continue;
		}
		if (isIgnored(filePath, getIgnores(name, config), options.cwd)) {
			continue;
		}
		const result = await TEXT_RUNNERS[name]({ ...options, filePath, text: content });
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