import type { ParseError } from "jsonc-parser";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import ignore from "ignore";
import { parse as parseJsonc } from "jsonc-parser";
import { globSync } from "tinyglobby";

interface TsConfigContent {
	exclude?: string[]
	files?: string[]
	include?: string[]
}

interface TsConfigFilesCache {
	files: Set<string>
	mtime: number
}

const tsConfigFilesCache = new Map<string, TsConfigFilesCache>();

function findTsConfig(cwd: string): string | null {
	let dir = resolve(cwd);
	while (true) {
		const file = resolve(dir, "tsconfig.json");
		if (existsSync(file)) {
			return file;
		}
		const parent = dirname(dir);
		if (parent === dir) {
			return null;
		}
		dir = parent;
	}
}

function readTsConfig(tsConfigPath: string): TsConfigContent {
	const errors: ParseError[] = [];
	const parsed = parseJsonc(readFileSync(tsConfigPath, "utf8"), errors, { allowTrailingComma: true }) as TsConfigContent | undefined;
	if (errors.length > 0 || !parsed) {
		return {};
	}
	return parsed;
}

function collectTsConfigFiles(tsConfigPath: string): Set<string> {
	const dir = dirname(tsConfigPath);
	const parsed = readTsConfig(tsConfigPath);
	const explicit = Array.isArray(parsed.files) ? parsed.files : [];
	const includes = Array.isArray(parsed.include) ? parsed.include : [];
	const excludes = Array.isArray(parsed.exclude) ? parsed.exclude : ["node_modules"];
	const patterns = includes.length > 0 ? includes : explicit.length > 0 ? [] : ["**/*"];
	const matcher = ignore().add(excludes);
	const covered = new Set<string>();
	if (patterns.length > 0) {
		const matched = globSync(patterns, {
			cwd: dir,
			dot: true,
			onlyFiles: true
		});
		for (const file of matched) {
			if (!matcher.ignores(file)) {
				covered.add(file);
			}
		}
	}
	for (const file of explicit) {
		const absolute = resolve(dir, file);
		if (existsSync(absolute)) {
			covered.add(relative(dir, absolute).split(sep)
				.join("/"));
		}
	}
	return covered;
}

function getTsConfigFiles(tsConfigPath: string): Set<string> {
	const mtime = statSync(tsConfigPath).mtimeMs;
	const cached = tsConfigFilesCache.get(tsConfigPath);
	if (cached?.mtime === mtime) {
		return cached.files;
	}
	const files = collectTsConfigFiles(tsConfigPath);
	tsConfigFilesCache.set(tsConfigPath, { files, mtime });
	return files;
}

export { findTsConfig, getTsConfigFiles };