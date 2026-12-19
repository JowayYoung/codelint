import { existsSync, statSync } from "node:fs";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import Ignore from "ignore";
import { glob } from "tinyglobby";

import type { LinterName, ResolvedCodelintConfig } from "./types";
import { LINTER_NAMES } from "./match";

const BUILTIN_IGNORES = [
	".git",
	".next",
	"coverage",
	"dist",
	"dist-vscode",
	"node_modules"
];

const DEFAULT_IGNORES: Record<LinterName, string[]> = {
	eslint: [],
	htmllint: [],
	jsonlint: ["*.min.json", "composer.lock", "package-lock.json"],
	markdownlint: [],
	prettier: ["*.lock", "*.lockb", "go.sum", "npm-shrinkwrap.json"],
	stylelint: [],
	yamllint: ["bun.lock", "pnpm-lock.yaml"]
};

interface FindFilesOptions {
	cwd: string
	ignores: string[]
	patterns: string[]
	targets?: string[]
}

function isOutsidePath(path: string): boolean {
	return path === ".." || path.startsWith(`..${sep}`) || isAbsolute(path);
}

function resolveTargets(cwd: string, targets: string[] = []): { outsideFiles: string[]; searchPatterns: string[] } {
	const searchPatterns: string[] = [];
	const outsideFiles: string[] = [];
	for (const target of targets) {
		const absolute = resolve(cwd, target);
		if (!existsSync(absolute)) {
			throw new Error(`路径不存在：${target}`);
		}
		const relativePath = relative(cwd, absolute);
		if (isOutsidePath(relativePath)) {
			outsideFiles.push(absolute);
			continue;
		}
		const normalized = (relativePath || ".").split(sep)
			.join("/");
		searchPatterns.push(statSync(absolute).isDirectory() ? `${normalized}/**/*` : normalized);
	}
	return { outsideFiles, searchPatterns };
}

async function globFiles(cwd: string, patterns: string[]): Promise<string[]> {
	const matched = await glob(patterns, {
		cwd,
		dot: true,
		expandDirectories: true,
		ignore: BUILTIN_IGNORES.map(name => `**/${name}/**`),
		onlyFiles: true
	});
	return matched.map(file => join(cwd, file));
}

function filterByIgnores(cwd: string, files: string[], ignores: string[]): string[] {
	const matcher = Ignore().add(ignores);
	return files.filter(file => {
		const relativePath = relative(cwd, file).split(sep)
			.join("/");
		return relativePath === ".." || relativePath.startsWith("../") || !matcher.ignores(relativePath);
	});
}

async function discoverFiles(cwd: string, targets?: string[]): Promise<string[]> {
	const { outsideFiles, searchPatterns } = resolveTargets(cwd, targets ?? []);
	const patterns = searchPatterns.length === 0 && outsideFiles.length === 0 ? ["**/*"] : searchPatterns;
	const inside = patterns.length > 0 ? await globFiles(cwd, patterns) : [];
	return [...new Set([...inside, ...outsideFiles])].sort();
}

async function findFiles(options: FindFilesOptions): Promise<string[]> {
	const { cwd, ignores, patterns, targets } = options;
	const { outsideFiles, searchPatterns } = resolveTargets(cwd, targets ?? []);
	if (searchPatterns.length === 0 && outsideFiles.length === 0) {
		searchPatterns.push(...patterns);
	}
	const inside = filterByIgnores(cwd, await globFiles(cwd, searchPatterns), ignores);
	return [...new Set([...inside, ...outsideFiles])].sort();
}

function getLinterIgnores(linter: LinterName, userIgnores: string[] = []): string[] {
	return [...BUILTIN_IGNORES, ...DEFAULT_IGNORES[linter], ...userIgnores];
}

function getPrettierIgnores(config: ResolvedCodelintConfig): string[] {
	const ignores = new Set<string>();
	for (const name of LINTER_NAMES) {
		for (const ignore of getLinterIgnores(name, config[name].ignores)) {
			ignores.add(ignore);
		}
	}
	return [...ignores];
}

export type { FindFilesOptions };
export {
	discoverFiles,
	filterByIgnores,
	findFiles,
	getLinterIgnores,
	getPrettierIgnores,
	isOutsidePath
};