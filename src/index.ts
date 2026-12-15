#!/usr/bin/env node
import type { LinterName } from "./core/types";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { argv, exit, version } from "node:process";
import { fileURLToPath } from "node:url";
import Chalk from "chalk";
import { Command } from "commander";
import Semver from "semver";
import { reportLinter, reportSummary } from "./core/reporter";
import { ACTION_TEXT, CMD_TEXT, LINTER_TEXT, LINT_TEXT } from "./langs";
import { Init, runLinters } from "./libs";

const LINTER_COMMANDS: LinterName[] = ["eslint", "jsonlint", "markdownlint", "stylelint", "yamllint"];

interface CliOptions {
	color?: boolean
	config?: string
	cwd: string
	fix?: boolean
	quiet?: boolean
}

if (Semver.lt(version, "v22.0.0")) {
	console.log(CMD_TEXT.judgeNode);
	exit(1);
}

const root = dirname(fileURLToPath(import.meta.url));
const packagePath = resolve(root, "../package.json");
const packageInfo = existsSync(packagePath) ? JSON.parse(readFileSync(packagePath, "utf8")) : {};
const packageVersion: string = packageInfo.version ?? "1.0.0";

// 执行校验
async function Run(files: string[], options: CliOptions, linters?: LinterName[]): Promise<void> {
	const cwd = resolve(options.cwd);
	try {
		const reports = await runLinters({
			configPath: options.config,
			cwd,
			files,
			fix: options.fix,
			linters
		});
		if (!options.quiet) {
			for (const report of reports) {
				reportLinter(report.name, report.result, cwd);
			}
		}
		const fixedCount = reports.reduce((total, report) => total + report.result.fixedCount, 0);
		const problems = reports.flatMap(report => report.result.problems);
		if (problems.length === 0 && fixedCount === 0) {
			console.log(LINT_TEXT.none);
			exit(0);
		}
		reportSummary(reports, fixedCount);
		exit(problems.some(problem => problem.severity === "error") ? 1 : 0);
	} catch(error) {
		console.log(error instanceof Error ? error.message : String(error));
		exit(1);
	}
}

const program = new Command();
program
	.name(CMD_TEXT.cmd)
	.usage("<command> [options] [files...]")
	.description(CMD_TEXT.desc)
	.version(CMD_TEXT.version(packageVersion), "-v, --version", ACTION_TEXT.version)
	.helpOption("-h, --help", ACTION_TEXT.help)
	.helpCommand("help [command]", ACTION_TEXT.helpCmd)
	.option("-f, --fix", ACTION_TEXT.fix)
	.option("-c, --cwd <dir>", "项目根目录", process.cwd())
	.option("--config <file>", "指定配置文件路径")
	.option("--no-color", "关闭彩色输出")
	.option("-q, --quiet", ACTION_TEXT.quiet);

// 公共选项统一挂在主命令上，子命令直接复用，避免同名选项互相覆盖
function getOptions(): CliOptions {
	const options: CliOptions = program.opts();
	if (options.color === false) {
		Chalk.level = 0;
	}
	return options;
}

program
	.arguments("[files...]")
	.action((files: string[]) => {
		void Run(files, getOptions());
	});

program
	.command("lint")
	.description("运行所有启用的校验器")
	.argument("[files...]")
	.action((files: string[]) => {
		void Run(files, getOptions());
	});

for (const name of LINTER_COMMANDS) {
	program
		.command(name)
		.description(`只运行 ${LINTER_TEXT[name]} 校验`)
		.argument("[files...]")
		.action((files: string[]) => {
			void Run(files, getOptions(), [name]);
		});
}

program
	.command("init")
	.alias("i")
	.description(ACTION_TEXT.init)
	.action(() => {
		Init(getOptions().cwd);
	});

program.parse(argv);