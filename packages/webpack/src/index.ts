import type { Compiler } from "webpack";
import { relative, resolve } from "node:path";
import { runCodelint } from "@codelint/api";
import { Compilation } from "webpack";

interface CodelintWebpackOptions {
	cwd?: string
	files?: string[]
}

class CodelintWebpackPlugin {
	private readonly options: CodelintWebpackOptions;
	constructor(options: CodelintWebpackOptions = {}) {
		this.options = options;
	}
	apply(compiler: Compiler): void {
		const cwd = resolve(this.options.cwd ?? compiler.context ?? process.cwd());
		compiler.hooks.thisCompilation.tap("CodelintWebpackPlugin", compilation => {
			compilation.hooks.processAssets.tapPromise({
				name: "CodelintWebpackPlugin",
				stage: Compilation.PROCESS_ASSETS_STAGE_REPORT
			}, async() => {
				try {
					const result = await runCodelint({ cwd, files: this.options.files });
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
			});
		});
	}
}

export type { CodelintWebpackOptions };
export { CodelintWebpackPlugin };