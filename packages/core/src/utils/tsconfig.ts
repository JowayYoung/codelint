import { existsSync, statSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import Ts from "typescript";

interface TsConfigFilesCache {
	checkedAt: number
	files: Set<string>
	mtime: number
}

const tsConfigFilesCache = new Map<string, TsConfigFilesCache>();
const REFRESH_INTERVAL = 1000;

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

function collectTsConfigFiles(tsConfigPath: string): Set<string> {
	const dir = dirname(tsConfigPath);
	const covered = new Set<string>();
	const read = Ts.readConfigFile(tsConfigPath, path => Ts.sys.readFile(path));
	if (read.error !== undefined || read.config === undefined) {
		return covered;
	}
	const parsed = Ts.parseJsonConfigFileContent(read.config, Ts.sys, dir, undefined, tsConfigPath);
	for (const file of parsed.fileNames) {
		covered.add(relative(dir, file).split(sep)
			.join("/"));
	}
	return covered;
}

function getTsConfigFiles(tsConfigPath: string, probe?: string): Set<string> {
	const mtime = statSync(tsConfigPath).mtimeMs;
	const now = Date.now();
	const cached = tsConfigFilesCache.get(tsConfigPath);
	if (cached?.mtime === mtime) {
		if (!probe || cached.files.has(probe) || now - cached.checkedAt < REFRESH_INTERVAL) {
			return cached.files;
		}
	}
	const files = collectTsConfigFiles(tsConfigPath);
	tsConfigFilesCache.set(tsConfigPath, { checkedAt: now, files, mtime });
	return files;
}

export { findTsConfig, getTsConfigFiles };