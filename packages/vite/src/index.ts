import type { CodelintResult } from "@yangzw/codelint-api";
import type { Plugin, ResolvedConfig } from "vite";
import { readFile } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";
import { formatProblems, loadProjectConfig, runCodelint, runCodelintText } from "@yangzw/codelint-api";

interface CodelintViteOptions {
	cwd?: string
	files?: string[]
	lintOnBuild?: boolean
	lintOnDev?: boolean
}

interface LintOutcome {
	failed: boolean
	message: string
	result?: CodelintResult
}

function isInside(cwd: string, filePath: string): boolean {
	const path = relative(cwd, filePath);
	return path === "" || !path.startsWith("..") && !isAbsolute(path);
}

async function readFileSafe(filePath: string): Promise<string | null> {
	try {
		return await readFile(filePath, "utf8");
	} catch {
		return null;
	}
}

async function lintProject(cwd: string, files: string[] | undefined): Promise<LintOutcome> {
	try {
		return { failed: false, message: "", result: await runCodelint({ cwd, files }) };
	} catch(error) {
		return { failed: true, message: error instanceof Error ? error.message : String(error) };
	}
}

function codelint(options: CodelintViteOptions = {}): Plugin {
	const cwd = resolve(options.cwd ?? process.cwd());
	const lintOnBuild = options.lintOnBuild ?? true;
	const lintOnDev = options.lintOnDev ?? true;
	let command: ResolvedConfig["command"] = "build";
	return {
		name: "codelint",
		async buildStart() {
			if (!lintOnBuild || command === "serve") {
				return;
			}
			const outcome = await lintProject(cwd, options.files);
			if (outcome.failed || !outcome.result) {
				this.warn(`Codelint 校验失败：${outcome.message}`);
				return;
			}
			if (outcome.result.problems.length === 0) {
				return;
			}
			const message = formatProblems(outcome.result.problems, cwd);
			if (outcome.result.errorCount > 0) {
				this.error(`Codelint 发现 ${outcome.result.errorCount} 个错误，已中断构建：\n${message}`);
				return;
			}
			this.warn(`Codelint 发现 ${outcome.result.warningCount} 个警告：\n${message}`);
		},
		configResolved(config) {
			command = config.command;
		},
		async handleHotUpdate(context) {
			if (!lintOnDev || !isInside(cwd, context.file)) {
				return;
			}
			try {
				const text = await readFileSafe(context.file);
				if (text === null) {
					return;
				}
				const config = await loadProjectConfig(cwd);
				const result = await runCodelintText({
					config,
					cwd,
					filePath: context.file,
					fix: false,
					text
				});
				if (result.problems.length === 0) {
					return;
				}
				context.server.config.logger.warn(`Codelint 发现 ${result.problems.length} 个问题：\n${formatProblems(result.problems, cwd)}`);
			} catch(error) {
				context.server.config.logger.warn(`Codelint 校验失败：${error instanceof Error ? error.message : String(error)}`);
			}
		}
	};
}

export type { CodelintViteOptions };
export { codelint };