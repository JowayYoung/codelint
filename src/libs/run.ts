import type { CodelintResult, LintContext, LintResult, LinterName, RunCodelintOptions } from "../core/types";
import type { LinterReport } from "../core/reporter";
import { resolve } from "node:path";
import { findFiles, getLinterIgnores, isLinterFile, LINTER_PATTERNS } from "../core/files";
import { CONFIG_TEXT } from "../langs";
import { findConfigFile, loadCodelintConfig, resolveCodelintConfig } from "../utils/config";
import { lintEslint } from "./eslint";
import { lintJsonlint } from "./jsonlint";
import { lintMarkdownlint } from "./markdownlint";
import { lintStylelint } from "./stylelint";
import { lintYamllint } from "./yamllint";

const LINTER_RUNNERS: Record<LinterName, (context: LintContext) => LintResult | Promise<LintResult>> = {
	eslint: lintEslint,
	jsonlint: lintJsonlint,
	markdownlint: lintMarkdownlint,
	stylelint: lintStylelint,
	yamllint: lintYamllint
};

function emptyResult(): LintResult {
	return {
		errorCount: 0,
		fixed: false,
		fixedCount: 0,
		problems: [],
		warningCount: 0
	};
}

// 执行所有启用的校验器，返回每个工具的校验结果
export async function runLinters(options: RunCodelintOptions = {}): Promise<LinterReport[]> {
	const cwd = resolve(options.cwd ?? process.cwd());
	const configPath = options.configPath ? resolve(cwd, options.configPath) : findConfigFile(cwd);
	if (!configPath) {
		throw new Error(CONFIG_TEXT.judgeConfig);
	}
	const config = resolveCodelintConfig(await loadCodelintConfig(configPath));
	const names = options.linters ?? (Object.keys(config) as LinterName[]).filter(name => config[name].enable);
	const reports: LinterReport[] = [];
	for (const name of names) {
		const files = (await findFiles({
			cwd,
			ignores: getLinterIgnores(name, config[name].ignores),
			patterns: LINTER_PATTERNS[name],
			targets: options.files
		})).filter(file => isLinterFile(name, file));
		if (files.length === 0) {
			reports.push({ name, result: emptyResult() });
			continue;
		}
		const result = await LINTER_RUNNERS[name]({
			cwd,
			files,
			fix: Boolean(options.fix)
		});
		reports.push({ name, result });
	}
	return reports;
}

// 程序化调用入口，返回汇总结果
export async function runCodelint(options: RunCodelintOptions = {}): Promise<CodelintResult> {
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