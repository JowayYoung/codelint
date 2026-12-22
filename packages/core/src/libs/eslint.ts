import type { ESLint as EslintType, Linter } from "eslint";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { eslintConfig } from "@yangzw/codelint-config";
import { ESLint as Eslint } from "eslint";
import TypescriptEslint from "typescript-eslint";

import type { LinterContext, LinterResult, LintProblem, TextLintOptions, TextLintResult } from "../base";
import { clearTsConfigCache, findTsConfig, getTsConfigFiles, getTsConfigMtime } from "../utils";

type EslintMode = "typed" | "untyped";

interface EslintRootCache {
	checkedAt: number
	mtime: number
	root: string | null
}

const eslintCache = new Map<string, Eslint>();
const eslintRootCache = new Map<string, EslintRootCache>();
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

function resolveTypedRoot(cwd: string, file: string): string | null {
	const absolute = isAbsolute(file) ? file : resolve(cwd, file);
	const tsConfigPath = findTsConfig(dirname(absolute));
	if (!tsConfigPath) {
		return null;
	}
	const tsConfigDir = resolve(tsConfigPath, "..");
	const key = toRelativePath(tsConfigDir, absolute);
	if (isOutsidePath(key)) {
		return null;
	}
	const mtime = getTsConfigMtime(tsConfigPath);
	const cacheKey = `${tsConfigPath}|${key}`;
	const now = Date.now();
	const cached = eslintRootCache.get(cacheKey);
	if (cached?.mtime === mtime && (cached.root !== null || now - cached.checkedAt < MODE_REFRESH_INTERVAL)) {
		return cached.root;
	}
	const covered = getTsConfigFiles(tsConfigPath, key);
	const root = covered.has(key) ? tsConfigDir : null;
	eslintRootCache.set(cacheKey, { checkedAt: now, mtime, root });
	return root;
}

function buildConfig(root: string, mode: EslintMode): Linter.Config[] {
	const base = {
		languageOptions: {
			parserOptions: {
				tsconfigRootDir: root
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

function getEslint(cwd: string, root: string, mode: EslintMode, fix: boolean): Eslint {
	const key = `${cwd}|${root}|${mode}|${fix}`;
	const cached = eslintCache.get(key);
	if (cached) {
		return cached;
	}
	const eslint = new Eslint({
		cwd,
		fix,
		overrideConfig: buildConfig(root, mode),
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
	const typedGroups = new Map<string, string[]>();
	const untyped: string[] = [];
	for (const file of context.files) {
		const root = resolveTypedRoot(context.cwd, file);
		if (root === null) {
			untyped.push(file);
		} else {
			const group = typedGroups.get(root);
			if (group === undefined) {
				typedGroups.set(root, [file]);
			} else {
				group.push(file);
			}
		}
	}
	const typedResults = await Promise.all([...typedGroups].map(async([root, files]) => await getEslint(context.cwd, root, "typed", true).lintFiles(files)));
	const untypedResults = untyped.length > 0 ? await getEslint(context.cwd, getTsConfigRoot(context.cwd), "untyped", true).lintFiles(untyped) : [];
	const results: EslintType.LintResult[] = [...typedResults.flat(), ...untypedResults];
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
	const root = resolveTypedRoot(options.cwd, options.filePath);
	const mode: EslintMode = root === null ? "untyped" : "typed";
	const fix = options.fix ?? true;
	const eslint = getEslint(options.cwd, root ?? getTsConfigRoot(options.cwd), mode, fix);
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
	eslintRootCache.clear();
	clearTsConfigCache();
}

export { clearEslintCache, runEslint, runEslintText };