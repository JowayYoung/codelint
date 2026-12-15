import type { Linter } from "eslint";
import { relative, resolve, sep } from "node:path";
import { ESLint as Eslint } from "eslint";
import TypescriptEslint from "typescript-eslint";

import type { LintContext, LintProblem, LintResult } from "../core/types";
import eslintConfig from "../configs/eslint";
import { findTsConfig, getTsConfigFiles } from "../utils/tsconfig";

const PARSED_EXTENSIONS = [".cjs", ".cts", ".html", ".js", ".jsx", ".mjs", ".mts", ".ts", ".tsx", ".vue"];

function isParsedFile(filePath: string): boolean {
	return PARSED_EXTENSIONS.some(extension => filePath.endsWith(extension));
}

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
	if (!tsConfigPath) {
		return [
			...eslintConfig,
			TypescriptEslint.configs.disableTypeChecked,
			base
		];
	}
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