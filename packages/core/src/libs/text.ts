import { relative, resolve, sep } from "node:path";
import Ignore from "ignore";

import type { LinterName, LintProblem, ResolvedCodelintConfig, TextLintOptions, TextLintResult } from "../base";
import { getLinterIgnores, getPrettierIgnores, isLinterFile, isLockFile, isOutsidePath, isPrettierScope, LINTER_ORDER } from "../base";
import { defaultCodelintConfig, formatFileText } from "../utils";
import { runEslintText } from "./eslint";
import { runHtmlText } from "./htmllint";
import { runJsonlintText } from "./jsonlint";
import { runMarkdownlintText } from "./markdownlint";
import { runPrettierText } from "./prettier";
import { runStylelintText } from "./stylelint";
import { runYamllintText } from "./yamllint";

const TEXT_RUNNERS: Record<LinterName, (options: TextLintOptions) => TextLintResult | Promise<TextLintResult>> = {
	eslint: runEslintText,
	htmllint: runHtmlText,
	jsonlint: runJsonlintText,
	markdownlint: runMarkdownlintText,
	prettier: runPrettierText,
	stylelint: runStylelintText,
	yamllint: runYamllintText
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

function mergeNeedsFix(current: boolean | undefined, next: boolean | undefined): boolean | undefined {
	if (next === true) {
		return true;
	}
	if (next === undefined) {
		return current === true ? true : undefined;
	}
	return current;
}

async function runFixChain(names: LinterName[], options: TextLintOptions, filePath: string): Promise<TextLintResult> {
	const problems: LintProblem[] = [];
	let content = options.text;
	for (const name of names) {
		const result = await TEXT_RUNNERS[name]({ ...options, filePath, text: content });
		problems.push(...result.problems.map(problem => ({ ...problem, linter: name })));
		if (result.content !== content) {
			content = result.content;
		}
	}
	return {
		content,
		fixed: content !== options.text,
		needsFix: content !== options.text,
		problems
	};
}

async function runParallel(names: LinterName[], options: TextLintOptions, filePath: string): Promise<TextLintResult> {
	const settled = await Promise.allSettled(names.map(async name => await TEXT_RUNNERS[name]({ ...options, filePath, text: options.text })));
	const problems: LintProblem[] = [];
	let needsFix: boolean | undefined = false;
	for (const [index, item] of settled.entries()) {
		if (item.status === "rejected") {
			throw item.reason instanceof Error ? item.reason : new Error(String(item.reason));
		}
		const result = item.value;
		problems.push(...result.problems.map(problem => ({ ...problem, linter: names[index] })));
		needsFix = mergeNeedsFix(needsFix, result.needsFix);
	}
	return {
		content: options.text,
		fixed: false,
		needsFix,
		problems
	};
}

async function runCodelintText(options: TextLintOptions): Promise<TextLintResult> {
	const config = options.config ?? defaultCodelintConfig();
	const fix = options.fix ?? true;
	const names = options.linters ?? LINTER_ORDER;
	const filePath = resolveInsideCwd(options.cwd, options.filePath);
	if (isLockFile(filePath)) {
		return {
			content: options.text,
			fixed: false,
			needsFix: false,
			problems: []
		};
	}
	const targets = names.filter(name => config[name].enable
		&& supportsFile(name, filePath)
		&& !isIgnored(filePath, getIgnores(name, config), options.cwd));
	const needsFormat = formatFileText(filePath, options.text) !== options.text;
	if (fix) {
		let content = options.text;
		let problems: LintProblem[] = [];
		if (targets.length > 0) {
			const result = await runFixChain(targets, { ...options, fix }, filePath);
			content = result.content;
			problems = result.problems;
		}
		const formatted = formatFileText(filePath, content);
		return {
			content: formatted,
			fixed: formatted !== options.text,
			needsFix: formatted !== options.text,
			problems
		};
	}
	if (targets.length === 0) {
		return {
			content: options.text,
			fixed: false,
			needsFix: needsFormat,
			problems: []
		};
	}
	const result = await runParallel(targets, { ...options, fix: false }, filePath);
	return {
		content: result.content,
		fixed: result.fixed,
		needsFix: result.needsFix === true || needsFormat,
		problems: result.problems
	};
}

export { runCodelintText };