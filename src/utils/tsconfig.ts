import type { ParseError } from "jsonc-parser";
import { existsSync, readFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import ignore from "ignore";
import { parse as parseJsonc } from "jsonc-parser";
import { globSync } from "tinyglobby";

interface TsConfigContent {
	exclude?: string[]
	files?: string[]
	include?: string[]
}

// 从指定目录逐级向上查找 tsconfig.json
export function findTsConfig(cwd: string): string | null {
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

// 解析 tsconfig.json，兼容其中的注释写法
function readTsConfig(tsConfigPath: string): TsConfigContent {
	const errors: ParseError[] = [];
	const parsed = parseJsonc(readFileSync(tsConfigPath, "utf8"), errors, { allowTrailingComma: true }) as TsConfigContent | undefined;
	if (errors.length > 0 || !parsed) {
		return {};
	}
	return parsed;
}

// 计算 tsconfig 收录的文件，用于区分哪些文件能拿到类型信息
export function getTsConfigFiles(tsConfigPath: string): Set<string> {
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