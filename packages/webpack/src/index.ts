import type { Compilation, Compiler } from "webpack";
import { readFile } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";
import { formatProblems, loadProjectConfig, runCodelint, runCodelintText } from "@yangzw/codelint-api";

interface CodelintWebpackOptions {
	cwd?: string
	files?: string[]
	lintOnBuild?: boolean
	lintOnDev?: boolean
}

function isInside(cwd: string, filePath: string): boolean {
	const path = relative(cwd, filePath);
	return path === "" || !path.startsWith("..") && !isAbsolute(path);
}

async function lintBuild(cwd: string, files: string[] | undefined, compilation: Compilation): Promise<void> {
	try {
		const result = await runCodelint({ cwd, files });
		for (const problem of result.problems) {
			const file = relative(cwd, problem.filePath) || problem.filePath;
			const error = new Error(`${file}:${problem.line}:${problem.column} ${problem.message} (${problem.rule})`);
			if (problem.severity === "error") {
				compilation.errors.push(error);
				continue;
			}
			compilation.warnings.push(error);
		}
	} catch(error) {
		compilation.warnings.push(new Error(`Codelint 校验失败：${error instanceof Error ? error.message : String(error)}`));
	}
}

async function readFileSafe(filePath: string): Promise<string | null> {
	try {
		return await readFile(filePath, "utf8");
	} catch {
		return null;
	}
}

async function lintDev(cwd: string, files: string[], compilation: Compilation): Promise<void> {
	try {
		const config = await loadProjectConfig(cwd);
		for (const file of files) {
			if (!isInside(cwd, file)) {
				continue;
			}
			const text = await readFileSafe(file);
			if (text === null) {
				continue;
			}
			const result = await runCodelintText({
				config,
				cwd,
				filePath: file,
				fix: false,
				text
			});
			if (result.problems.length === 0) {
				continue;
			}
			compilation.warnings.push(new Error(`Codelint 发现 ${result.problems.length} 个问题：\n${formatProblems(result.problems, cwd)}`));
		}
	} catch(error) {
		compilation.warnings.push(new Error(`Codelint 校验失败：${error instanceof Error ? error.message : String(error)}`));
	}
}

class CodelintWebpackPlugin {
	private readonly options: CodelintWebpackOptions;
	constructor(options: CodelintWebpackOptions = {}) {
		this.options = options;
	}
	apply(compiler: Compiler): void {
		const cwd = resolve(this.options.cwd ?? compiler.context ?? process.cwd());
		const lintOnBuild = this.options.lintOnBuild ?? true;
		const lintOnDev = this.options.lintOnDev ?? true;
		compiler.hooks.thisCompilation.tap("CodelintWebpackPlugin", compilation => {
			compilation.hooks.processAssets.tapPromise({
				name: "CodelintWebpackPlugin",
				stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT
			}, async() => {
				const modifiedFiles = compiler.watchMode ? [...compiler.modifiedFiles ?? []] : [];
				if (modifiedFiles.length > 0) {
					if (lintOnDev) {
						await lintDev(cwd, modifiedFiles, compilation);
					}
					return;
				}
				if (lintOnBuild) {
					await lintBuild(cwd, this.options.files, compilation);
				}
			});
		});
	}
}

export type { CodelintWebpackOptions };
export { CodelintWebpackPlugin };