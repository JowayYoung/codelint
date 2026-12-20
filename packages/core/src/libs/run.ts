import { resolve } from "node:path";

import type { CodelintResult, LintContext, LinterName, LinterReport, LintResult, RunCodelintOptions } from "../base";
import { discoverFiles, filterByIgnores, getLinterIgnores, getPrettierIgnores, isFormatTarget, isLinterFile, isPrettierScope, LINTER_ORDER } from "../base";
import { CONFIG_TEXT } from "../langs";
import { findConfigFile, loadCodelintConfig, resolveCodelintConfig } from "../utils";
import { lintEslint } from "./eslint";
import { lintFormat } from "./format";
import { lintHtml } from "./htmllint";
import { lintJsonlint } from "./jsonlint";
import { lintMarkdownlint } from "./markdownlint";
import { lintPrettier } from "./prettier";
import { lintStylelint } from "./stylelint";
import { lintYamllint } from "./yamllint";

const LINTER_RUNNERS: Record<LinterName, (context: LintContext) => LintResult | Promise<LintResult>> = {
	eslint: lintEslint,
	htmllint: lintHtml,
	jsonlint: lintJsonlint,
	markdownlint: lintMarkdownlint,
	prettier: lintPrettier,
	stylelint: lintStylelint,
	yamllint: lintYamllint
};

function emptyResult(): LintResult {
	return {
		errorCount: 0,
		fixedCount: 0,
		problems: [],
		warningCount: 0
	};
}

async function runLinters(options: RunCodelintOptions = {}): Promise<LinterReport[]> {
	const cwd = resolve(options.cwd ?? process.cwd());
	const configPath = options.configPath ? resolve(cwd, options.configPath) : findConfigFile(cwd);
	if (!configPath) {
		throw new Error(CONFIG_TEXT.judgeConfig);
	}
	const config = resolveCodelintConfig(await loadCodelintConfig(configPath));
	const names = options.linters ?? LINTER_ORDER.filter(name => config[name].enable);
	const discovered = await discoverFiles(cwd, options.files);
	const reports: LinterReport[] = [];
	for (const name of names) {
		const isPrettier = name === "prettier";
		const ignores = isPrettier ? getPrettierIgnores(config) : getLinterIgnores(name, config[name].ignores);
		const files = filterByIgnores(cwd, discovered, ignores)
			.filter(file => isPrettier ? isPrettierScope(file) : isLinterFile(name, file));
		if (files.length === 0) {
			reports.push({ name, result: emptyResult() });
			continue;
		}
		const result = await LINTER_RUNNERS[name]({
			cwd,
			files
		});
		reports.push({ name, result });
	}
	if (options.linters === undefined) {
		const files = filterByIgnores(cwd, discovered, getPrettierIgnores(config))
			.filter(file => isFormatTarget(file));
		const result = files.length > 0 ? lintFormat({ cwd, files }) : emptyResult();
		reports.push({ name: "format", result });
	}
	return reports;
}

async function runCodelint(options: RunCodelintOptions = {}): Promise<CodelintResult> {
	const reports = await runLinters(options);
	const problems = reports.flatMap(report => report.result.problems);
	const errorCount = problems.filter(problem => problem.severity === "error").length;
	const fixedCount = reports.reduce((total, report) => total + report.result.fixedCount, 0);
	return {
		errorCount,
		fixedCount,
		problems,
		warningCount: problems.length - errorCount
	};
}

export { runCodelint, runLinters };