import { existsSync, statSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import Ts from "typescript";

interface TsConfigFilesCache {
	checkedAt: number
	files: Set<string>
	mtime: number
}

interface TsConfigPathCache {
	checkedAt: number
	path: string | null
}

const tsConfigFilesCache = new Map<string, TsConfigFilesCache>();
const tsConfigPathCache = new Map<string, TsConfigPathCache>();
const REFRESH_INTERVAL = 5000;

function findTsConfig(cwd: string): string | null {
	const now = Date.now();
	const cached = tsConfigPathCache.get(cwd);
	if (cached && now - cached.checkedAt < REFRESH_INTERVAL) {
		return cached.path;
	}
	let dir = resolve(cwd);
	let path: string | null = null;
	while (true) {
		const file = resolve(dir, "tsconfig.json");
		if (existsSync(file)) {
			path = file;
			break;
		}
		const parent = dirname(dir);
		if (parent === dir) {
			break;
		}
		dir = parent;
	}
	tsConfigPathCache.set(cwd, { checkedAt: now, path });
	return path;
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

function getTsConfigMtime(tsConfigPath: string): number {
	return statSync(tsConfigPath).mtimeMs;
}

function clearTsConfigCache(): void {
	tsConfigFilesCache.clear();
	tsConfigPathCache.clear();
}

export {
	clearTsConfigCache,
	collectTsConfigFiles,
	findTsConfig,
	getTsConfigFiles,
	getTsConfigMtime
};