import type { LintContext, LintProblem, LintResult } from "../core/types";
import type { Linter } from "eslint";
import { relative, resolve, sep } from "node:path";
import { ESLint as Eslint } from "eslint";
import TypescriptEslint from "typescript-eslint";
import eslintConfig from "../configs/eslint";
import { findTsConfig, getTsConfigFiles } from "../utils/tsconfig";

// typescript-eslint 的解析器会接管所有 js 与 ts 文件，这些文件都需要能被工程收录
const PARSED_EXTENSIONS = [".cjs", ".cts", ".html", ".js", ".jsx", ".mjs", ".mts", ".ts", ".tsx", ".vue"];

// 判断文件是否由 typescript-eslint 解析
function isParsedFile(filePath: string): boolean {
	return PARSED_EXTENSIONS.some(extension => filePath.endsWith(extension));
}

// 组装最终生效的 Eslint 配置
function buildConfig(cwd: string, files: string[]): Linter.Config[] {
	const base = {
		languageOptions: {
			parserOptions: {
				tsconfigRootDir: cwd
			}
		},
		name: "codelint"
	};
	const tsConfigPath = findTsConfig(cwd);
	// 项目内不存在 tsconfig.json 时关闭类型感知规则，保证任意项目都能正常解析
	if (!tsConfigPath) {
		return [
			...eslintConfig,
			TypescriptEslint.configs.disableTypeChecked,
			base
		];
	}
	// 项目内存在 tsconfig.json 时只为被其收录的文件开启类型感知
	// 其余文件若强行开启会因为找不到工程而解析失败
	const covered = getTsConfigFiles(tsConfigPath);
	const tsConfigDir = resolve(tsConfigPath, "..");
	const uncovered = files.filter(file => {
		if (!isParsedFile(file)) {
			return false;
		}
		const key = relative(tsConfigDir, file).split(sep)
			.join("/");
		return !key.startsWith("..") && !covered.has(key);
	});
	if (uncovered.length === 0) {
		return [
			...eslintConfig,
			base
		];
	}
	return [
		...eslintConfig,
		{
			files: uncovered.map(file => relative(cwd, file).split(sep)
				.join("/")),
			languageOptions: {
				parserOptions: {
					program: null,
					project: false,
					projectService: false
				}
			},
			name: "codelint uncovered",
			rules: TypescriptEslint.configs.disableTypeChecked.rules
		},
		base
	];
}

// Eslint 校验，规则集强制内置，不读取用户目录下的任何配置
export async function lintEslint(context: LintContext): Promise<LintResult> {
	const eslint = new Eslint({
		cwd: context.cwd,
		fix: context.fix,
		overrideConfig: buildConfig(context.cwd, context.files),
		overrideConfigFile: true
	});
	const results = await eslint.lintFiles(context.files);
	if (context.fix) {
		await Eslint.outputFixes(results);
	}
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	for (const result of results) {
		if (result.output !== undefined) {
			fixedCount++;
		}
		for (const message of result.messages) {
			problems.push({
				column: message.column ?? 1,
				filePath: result.filePath,
				fixable: Boolean(message.fix),
				line: message.line ?? 1,
				message: message.message,
				rule: message.ruleId ?? "eslint",
				severity: message.severity === 2 ? "error" : "warning"
			});
		}
	}
	const errorCount = problems.filter(problem => problem.severity === "error").length;
	return {
		errorCount,
		fixed: fixedCount > 0,
		fixedCount,
		problems,
		warningCount: problems.length - errorCount
	};
}