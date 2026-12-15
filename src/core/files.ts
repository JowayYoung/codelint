import type { LinterName } from "./types";
import { existsSync, statSync } from "node:fs";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import ignore from "ignore";
import { glob } from "tinyglobby";

// 内置忽略规则，用户无法移除
const BUILTIN_IGNORES = [
	".git",
	".next",
	".turbo",
	"build",
	"coverage",
	"dist",
	"node_modules"
];

// 各工具的默认忽略规则
const DEFAULT_IGNORES: Record<LinterName, string[]> = {
	eslint: [],
	jsonlint: ["*.min.json", "composer.lock", "package-lock.json", "package.json"],
	markdownlint: [],
	stylelint: [],
	yamllint: ["bun.lock", "pnpm-lock.yaml"]
};

// 各工具负责的文件扩展名
const LINTER_EXTENSIONS: Record<LinterName, string[]> = {
	eslint: [".cjs", ".cjsx", ".cts", ".ctsx", ".html", ".js", ".jsx", ".mjs", ".mjsx", ".mts", ".mtsx", ".ts", ".tsx", ".vue"],
	jsonlint: [".json"],
	markdownlint: [".markdown", ".md"],
	stylelint: [".css", ".html", ".less", ".scss", ".vue"],
	yamllint: [".yaml", ".yml"]
};

// 各工具的默认检索规则
export const LINTER_PATTERNS: Record<LinterName, string[]> = {
	eslint: ["**/*.{cjs,cjsx,cts,ctsx,html,js,jsx,mjs,mjsx,mts,mtsx,ts,tsx,vue}"],
	jsonlint: ["**/*.json"],
	markdownlint: ["**/*.{markdown,md}"],
	stylelint: ["**/*.{css,html,less,scss,vue}"],
	yamllint: ["**/*.{yaml,yml}"]
};

export interface FindFilesOptions {
	cwd: string
	ignores: string[]
	patterns: string[]
	targets?: string[]
}

// 判断文件是否属于指定工具的负责范围
export function isLinterFile(linter: LinterName, filePath: string): boolean {
	const extensions = LINTER_EXTENSIONS[linter];
	return extensions.some(extension => filePath.endsWith(extension));
}

// 获取指定工具的完整忽略规则
export function getLinterIgnores(linter: LinterName, userIgnores: string[] = []): string[] {
	return [...BUILTIN_IGNORES, ...DEFAULT_IGNORES[linter], ...userIgnores];
}

// 检索需要校验的文件，统一按 gitignore 规则过滤
export async function findFiles(options: FindFilesOptions): Promise<string[]> {
	const { cwd, ignores, patterns, targets } = options;
	const matcher = ignore().add(ignores);
	const searchPatterns: string[] = [];
	const outsideFiles: string[] = [];

	for (const target of targets ?? []) {
		const absolute = resolve(cwd, target);
		if (!existsSync(absolute)) {
			continue;
		}
		const relativePath = relative(cwd, absolute);
		if (relativePath.startsWith("..") || isAbsolute(relativePath)) {
			outsideFiles.push(absolute);
			continue;
		}
		// 目标就是 cwd 本身时 relative 为空串，拼出的模式会变成 "/**/*"
		// 那是一个绝对路径模式，会扫全盘导致内存爆掉，这里统一用 "." 表示
		const normalized = (relativePath || ".").split(sep).join("/");
		searchPatterns.push(statSync(absolute).isDirectory() ? `${normalized}/**/*` : normalized);
	}

	if (searchPatterns.length === 0 && outsideFiles.length === 0) {
		searchPatterns.push(...patterns);
	}

	const matched = await glob(searchPatterns, {
		cwd,
		dot: true,
		expandDirectories: true,
		onlyFiles: true
	});

	const inside = matched
		.map(file => join(cwd, file))
		.filter(file => !matcher.ignores(relative(cwd, file).split(sep)
			.join("/")));

	return [...new Set([...inside, ...outsideFiles])].sort();
}