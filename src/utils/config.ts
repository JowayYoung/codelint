import type { CodelintConfig, LinterName, ResolvedCodelintConfig } from "../core/types";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createJiti } from "jiti";
import { CONFIG_TEXT } from "../langs";

const CONFIG_NAMES = [
	"codelint.config.ts",
	"codelint.config.mts",
	"codelint.config.cts",
	"codelint.config.js",
	"codelint.config.mjs",
	"codelint.config.cjs",
	"codelint.config.json"
];

const LINTER_NAMES: LinterName[] = ["eslint", "jsonlint", "markdownlint", "stylelint", "yamllint"];

const jiti = createJiti(import.meta.url, {
	interopDefault: true,
	moduleCache: false
});

// 从指定目录逐级向上查找配置文件
export function findConfigFile(cwd: string): string | null {
	let dir = resolve(cwd);
	while (true) {
		for (const name of CONFIG_NAMES) {
			const file = join(dir, name);
			if (existsSync(file)) {
				return file;
			}
		}
		const parent = dirname(dir);
		if (parent === dir) {
			return null;
		}
		dir = parent;
	}
}

// 加载配置文件，支持 ts 与 js
export async function loadCodelintConfig(configPath: string): Promise<CodelintConfig> {
	const loaded = await jiti.import<Record<string, unknown>>(configPath);
	const value = (loaded?.default ?? loaded) as CodelintConfig | undefined;
	return value ?? {};
}

// 归一化配置：段落缺失即禁用，段落存在则默认启用
export function resolveCodelintConfig(config: CodelintConfig): ResolvedCodelintConfig {
	const resolved: ResolvedCodelintConfig = {
		eslint: { enable: false, ignores: [] },
		jsonlint: { enable: false, ignores: [] },
		markdownlint: { enable: false, ignores: [] },
		stylelint: { enable: false, ignores: [] },
		yamllint: { enable: false, ignores: [] }
	};
	for (const name of LINTER_NAMES) {
		const section = config?.[name];
		resolved[name] = {
			enable: Boolean(section) && section?.enable !== false,
			ignores: Array.isArray(section?.ignores) ? section.ignores : []
		};
	}
	for (const key of Object.keys(config ?? {})) {
		if (!LINTER_NAMES.includes(key as LinterName)) {
			console.warn(CONFIG_TEXT.unknownKey.replace("%s", key));
		}
	}
	return resolved;
}