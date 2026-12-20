import { resolve } from "node:path";

import type { CodelintResult, LinterContext, LinterName, LinterReport, LinterResult, RunCodelintOptions } from "../base";
import { discoverFiles, filterByIgnores, getLinterIgnores, getPrettierIgnores, isLinterFile, isPrettierScope, LINTER_ORDER } from "../base";
import { CONFIG_TEXT } from "../langs";
import { findConfigFile, loadCodelintConfig, resolveCodelintConfig } from "../utils";
import { runEslint } from "./eslint";
import { runFormat } from "./format";
import { runHtml } from "./htmllint";
import { runJsonlint } from "./jsonlint";
import { runMarkdownlint } from "./markdownlint";
import { runPrettier } from "./prettier";
import { runStylelint } from "./stylelint";
import { runYamllint } from "./yamllint";

const LINTER_RUNNERS: Record<LinterName, (context: LinterContext) => LinterResult | Promise<LinterResult>> = {
	eslint: runEslint,
	htmllint: runHtml,
	jsonlint: runJsonlint,
	markdownlint: runMarkdownlint,
	prettier: runPrettier,
	stylelint: runStylelint,
	yamllint: runYamllint
};

function emptyResult(): LinterResult {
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
		const result = discovered.length > 0 ? runFormat({ cwd, files: discovered }) : emptyResult();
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