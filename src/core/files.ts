import { existsSync, statSync } from "node:fs";
import { basename, isAbsolute, join, relative, resolve, sep } from "node:path";
import Ignore from "ignore";
import { glob } from "tinyglobby";

import type { LinterName } from "./types";

const BUILTIN_IGNORES = [
	".git",
	".next",
	"coverage",
	"dist",
	"dist-vscode",
	"node_modules"
];

const LINTER_NAMES: LinterName[] = ["eslint", "jsonlint", "markdownlint", "stylelint", "yamllint"];

const DEFAULT_IGNORES: Record<LinterName, string[]> = {
	eslint: [],
	jsonlint: ["*.min.json", "composer.lock", "package-lock.json"],
	markdownlint: [],
	stylelint: [],
	yamllint: ["bun.lock", "pnpm-lock.yaml"]
};

const FIELD_ORDER_FILES = ["package.json"];

const LINTER_EXTENSIONS: Record<LinterName, string[]> = {
	eslint: [".cjs", ".cjsx", ".cts", ".ctsx", ".html", ".js", ".jsx", ".mjs", ".mjsx", ".mts", ".mtsx", ".ts", ".tsx", ".vue"],
	jsonlint: [".json", ".jsonc"],
	markdownlint: [".markdown", ".md"],
	stylelint: [".css", ".html", ".less", ".scss", ".vue"],
	yamllint: [".yaml", ".yml"]
};

const LINTER_PATTERNS: Record<LinterName, string[]> = {
	eslint: ["**/*.{cjs,cjsx,cts,ctsx,html,js,jsx,mjs,mjsx,mts,mtsx,ts,tsx,vue}"],
	jsonlint: ["**/*.{json,jsonc}"],
	markdownlint: ["**/*.{markdown,md}"],
	stylelint: ["**/*.{css,html,less,scss,vue}"],
	yamllint: ["**/*.{yaml,yml}"]
};

interface FindFilesOptions {
	cwd: string
	ignores: string[]
	patterns: string[]
	targets?: string[]
}

function isLinterFile(linter: LinterName, filePath: string): boolean {
	const extensions = LINTER_EXTENSIONS[linter];
	return extensions.some(extension => filePath.endsWith(extension));
}

function getLinterNamesForFile(filePath: string): LinterName[] {
	return LINTER_NAMES.filter(name => isLinterFile(name, filePath));
}

function getLinterIgnores(linter: LinterName, userIgnores: string[] = []): string[] {
	return [...BUILTIN_IGNORES, ...DEFAULT_IGNORES[linter], ...userIgnores];
}

function keepsFieldOrder(filePath: string): boolean {
	return FIELD_ORDER_FILES.includes(basename(filePath));
}

async function findFiles(options: FindFilesOptions): Promise<string[]> {
	const { cwd, ignores, patterns, targets } = options;
	const matcher = Ignore().add(ignores);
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

export type { FindFilesOptions };
export {
	findFiles,
	getLinterIgnores,
	getLinterNamesForFile,
	isLinterFile,
	keepsFieldOrder,
	LINTER_NAMES,
	LINTER_PATTERNS
};