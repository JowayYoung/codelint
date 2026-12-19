import type { Plugin } from "vite";
import { readFile } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";
import { formatProblems, loadProjectConfig, runCodelint, runCodelintText } from "@codelint/api";

interface CodelintViteOptions {
	cwd?: string
	files?: string[]
	lintOnBuild?: boolean
	lintOnDev?: boolean
}

function isInside(cwd: string, filePath: string): boolean {
	const path = relative(cwd, filePath);
	return path === "" || !path.startsWith("..") && !isAbsolute(path);
}

function codelint(options: CodelintViteOptions = {}): Plugin {
	const cwd = resolve(options.cwd ?? process.cwd());
	const lintOnBuild = options.lintOnBuild ?? true;
	const lintOnDev = options.lintOnDev ?? true;
	return {
		name: "codelint",
		async buildStart() {
			if (!lintOnBuild) {
				return;
			}
			try {
				const result = await runCodelint({ cwd, files: options.files });
				if (result.problems.length === 0) {
					return;
				}
				const message = formatProblems(result.problems, cwd);
				if (result.errorCount > 0) {
					this.error(`Codelint 发现 ${result.errorCount} 个错误，已中断构建：\n${message}`);
					return;
				}
				this.warn(`Codelint 发现 ${result.warningCount} 个警告：\n${message}`);
			} catch(error) {
				this.warn(`Codelint 校验失败：${error instanceof Error ? error.message : String(error)}`);
			}
		},
		async handleHotUpdate(context) {
			if (!lintOnDev || !isInside(cwd, context.file)) {
				return;
			}
			try {
				const text = await readFile(context.file, "utf8");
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