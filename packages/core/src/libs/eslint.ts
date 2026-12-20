import type { ESLint as EslintType, Linter } from "eslint";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { eslintConfig } from "@codelint/config";
import { ESLint as Eslint } from "eslint";
import TypescriptEslint from "typescript-eslint";

import type { LinterContext, LinterResult, LintProblem, TextLintOptions, TextLintResult } from "../base";
import { clearTsConfigCache, findTsConfig, getTsConfigFiles, getTsConfigMtime } from "../utils";

type EslintMode = "typed" | "untyped";

interface EslintModeCache {
	checkedAt: number
	mode: EslintMode
	mtime: number
}

const eslintCache = new Map<string, Eslint>();
const eslintModeCache = new Map<string, EslintModeCache>();
const MODE_REFRESH_INTERVAL = 5000;

function toRelativePath(base: string, file: string): string {
	return relative(base, file).split(sep)
		.join("/");
}

function isOutsidePath(path: string): boolean {
	return path === ".." || path.startsWith("../") || isAbsolute(path);
}

function getTsConfigRoot(cwd: string): string {
	const tsConfigPath = findTsConfig(cwd);
	return tsConfigPath ? resolve(tsConfigPath, "..") : cwd;
}

function getEslintMode(cwd: string, file: string): EslintMode {
	const tsConfigPath = findTsConfig(cwd);
	if (!tsConfigPath) {
		return "untyped";
	}
	const tsConfigDir = resolve(tsConfigPath, "..");
	const key = toRelativePath(tsConfigDir, file);
	if (isOutsidePath(key)) {
		return "untyped";
	}
	const mtime = getTsConfigMtime(tsConfigPath);
	const cacheKey = `${tsConfigPath}|${key}`;
	const now = Date.now();
	const cached = eslintModeCache.get(cacheKey);
	if (cached && cached.mtime === mtime && (cached.mode === "typed" || now - cached.checkedAt < MODE_REFRESH_INTERVAL)) {
		return cached.mode;
	}
	const covered = getTsConfigFiles(tsConfigPath, key);
	const mode: EslintMode = covered.has(key) ? "typed" : "untyped";
	eslintModeCache.set(cacheKey, { checkedAt: now, mode, mtime });
	return mode;
}

function buildConfig(cwd: string, mode: EslintMode): Linter.Config[] {
	const base = {
		languageOptions: {
			parserOptions: {
				tsconfigRootDir: getTsConfigRoot(cwd)
			}
		},
		name: "codelint"
	};
	if (mode === "untyped") {
		return [
			...eslintConfig,
			TypescriptEslint.configs.disableTypeChecked,
			base
		];
	}
	return [
		...eslintConfig,
		base
	];
}

function getEslint(cwd: string, mode: EslintMode, fix: boolean): Eslint {
	const key = `${cwd}|${mode}|${fix}`;
	const cached = eslintCache.get(key);
	if (cached) {
		return cached;
	}
	const eslint = new Eslint({
		cwd,
		fix,
		overrideConfig: buildConfig(cwd, mode),
		overrideConfigFile: true
	});
	eslintCache.set(key, eslint);
	return eslint;
}

function toProblems(messages: Linter.LintMessage[], filePath: string): LintProblem[] {
	return messages.map(message => ({
		column: message.column ?? 1,
		endColumn: message.endColumn,
		endLine: message.endLine,
		filePath,
		fixable: Boolean(message.fix),
		line: message.line ?? 1,
		message: message.message,
		rule: message.ruleId ?? "eslint",
		severity: message.severity === 2 ? "error" : "warning"
	}));
}

async function runEslint(context: LinterContext): Promise<LinterResult> {
	const typed: string[] = [];
	const untyped: string[] = [];
	for (const file of context.files) {
		if (getEslintMode(context.cwd, file) === "typed") {
			typed.push(file);
		} else {
			untyped.push(file);
		}
	}
	const [typedResults, untypedResults] = await Promise.all([
		typed.length > 0 ? getEslint(context.cwd, "typed", true).lintFiles(typed) : Promise.resolve([]),
		untyped.length > 0 ? getEslint(context.cwd, "untyped", true).lintFiles(untyped) : Promise.resolve([])
	]);
	const results: EslintType.LintResult[] = [...typedResults, ...untypedResults];
	await Eslint.outputFixes(results);
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	for (const result of results) {
		if (result.output !== undefined) {
			fixedCount++;
		}
		problems.push(...toProblems(result.messages, result.filePath));
	}
	const errorCount = problems.filter(problem => problem.severity === "error").length;
	return {
		errorCount,
		fixedCount,
		problems,
		warningCount: problems.length - errorCount
	};
}

async function runEslintText(options: TextLintOptions): Promise<TextLintResult> {
	const mode = getEslintMode(options.cwd, options.filePath);
	const fix = options.fix ?? true;
	const eslint = getEslint(options.cwd, mode, fix);
	const results = await eslint.lintText(options.text, { filePath: options.filePath, warnIgnored: false });
	const problems: LintProblem[] = [];
	let content = options.text;
	for (const result of results) {
		if (result.output !== undefined) {
			content = result.output;
		}
		problems.push(...toProblems(result.messages, options.filePath));
	}
	return {
		content,
		fixed: fix && content !== options.text,
		needsFix: fix ? content !== options.text : problems.some(problem => problem.fixable),
		problems
	};
}

function clearEslintCache(): void {
	eslintCache.clear();
	eslintModeCache.clear();
	clearTsConfigCache();
}

export { clearEslintCache, runEslint, runEslintText };