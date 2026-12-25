import type { LinterName } from "@yangzw/codelint-api";
import { existsSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";
import { exit } from "node:process";
import { deployConfig, reportLinter, reportSummary, runLinters, LINTER_NAMES } from "@yangzw/codelint-api";
import { LINTER_TEXT } from "@yangzw/codelint-core/langs";
import Chalk from "chalk";
import { Command } from "commander";

import { ACTION_TEXT, CMD_TEXT, INIT_TEXT, LINT_TEXT } from "./langs";

interface CliOptions {
	config?: string
	plain?: boolean
	quiet?: boolean
	root: string
}

function resolvePath(root: string, target: string): string {
	if (isAbsolute(target)) {
		return resolve(target);
	}
	const fromRoot = resolve(root, target);
	if (existsSync(fromRoot)) {
		return fromRoot;
	}
	const fromCwd = resolve(target);
	return existsSync(fromCwd) ? fromCwd : fromRoot;
}

async function runLintersWithReport(files: string[], options: CliOptions, linters?: LinterName[]): Promise<void> {
	const cwd = resolve(options.root);
	try {
		const reports = await runLinters({
			configPath: options.config ? resolvePath(cwd, options.config) : undefined,
			cwd,
			files: files.map(file => resolvePath(cwd, file)),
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
			return;
		}
		reportSummary(reports, fixedCount);
		exit(problems.some(problem => problem.severity === "error") ? 1 : 0);
	} catch(error) {
		console.log(error instanceof Error ? error.message : String(error));
		exit(1);
	}
}

function createProgram(version: string): Command {
	const program = new Command();
	program
		.name(CMD_TEXT.cmd)
		.usage("<command> [options] [files...]")
		.description(CMD_TEXT.desc)
		.version(CMD_TEXT.version(version), "-v, --version", ACTION_TEXT.version)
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
			void runLintersWithReport(files, getOptions());
		});
	program
		.command("lint")
		.description(ACTION_TEXT.lint)
		.argument("[files...]")
		.action((files: string[]) => {
			void runLintersWithReport(files, getOptions());
		});
	for (const name of LINTER_NAMES) {
		program
			.command(name)
			.description(ACTION_TEXT.linter(LINTER_TEXT[name]))
			.argument("[files...]")
			.action((files: string[]) => {
				void runLintersWithReport(files, getOptions(), [name]);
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
	return program;
}

export type { CliOptions };
export { createProgram };