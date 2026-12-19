#!/usr/bin/env node
import type { LinterName } from "@codelint/api";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { argv, exit, version } from "node:process";
import { fileURLToPath } from "node:url";
import { deployConfig, LINTER_NAMES, reportLinter, reportSummary, runLinters } from "@codelint/api";
import { LINTER_TEXT } from "@codelint/core/langs";
import Chalk from "chalk";
import { Command } from "commander";
import Semver from "semver";

import { ACTION_TEXT, CMD_TEXT, INIT_TEXT, LINT_TEXT } from "./langs";

interface CliOptions {
	config?: string
	plain?: boolean
	quiet?: boolean
	root: string
}

if (Semver.lt(version, "v26.0.0")) {
	console.log(CMD_TEXT.judgeNode);
	exit(1);
}

if (argv.includes("-p") || argv.includes("--plain")) {
	Chalk.level = 0;
}

const root = dirname(fileURLToPath(import.meta.url));
const packagePath = resolve(root, "../package.json");
const packageInfo = existsSync(packagePath) ? JSON.parse(readFileSync(packagePath, "utf8")) : {};
const packageVersion: string = packageInfo.version ?? "1.0.0";

async function Run(files: string[], options: CliOptions, linters?: LinterName[]): Promise<void> {
	const cwd = resolve(options.root);
	try {
		const reports = await runLinters({
			configPath: options.config,
			cwd,
			files,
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
	.option("-c, --config <file>", ACTION_TEXT.config)
	.option("-p, --plain", ACTION_TEXT.plain)
	.option("-q, --quiet", ACTION_TEXT.quiet)
	.option("-r, --root <dir>", ACTION_TEXT.root, process.cwd());

function getOptions(): CliOptions {
	const options: CliOptions = program.opts();
	if (options.plain) {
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
	.description(ACTION_TEXT.lint)
	.argument("[files...]")
	.action((files: string[]) => {
		void Run(files, getOptions());
	});

for (const name of LINTER_NAMES) {
	program
		.command(name)
		.description(ACTION_TEXT.linter(LINTER_TEXT[name]))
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
		const result = deployConfig({ root: getOptions().root });
		console.log(result.created ? INIT_TEXT.done(result.path) : INIT_TEXT.exists(result.path));
	});

program.parse(argv);