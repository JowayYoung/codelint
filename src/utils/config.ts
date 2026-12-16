import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createJiti } from "jiti";

import type { CodelintConfig, ResolvedCodelintConfig } from "../core";
import { LINTER_NAMES } from "../core";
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

function findConfigFile(cwd: string): string | null {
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

async function loadCodelintConfig(configPath: string): Promise<CodelintConfig> {
	const jiti = createJiti(pathToFileURL(configPath).href, {
		interopDefault: true,
		moduleCache: false
	});
	const loaded = await jiti.import<Record<string, unknown>>(configPath);
	const value = (loaded?.default ?? loaded) as CodelintConfig | undefined;
	return value ?? {};
}

function resolveCodelintConfig(config: CodelintConfig): ResolvedCodelintConfig {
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
		if (!LINTER_NAMES.includes(key as typeof LINTER_NAMES[number])) {
			console.warn(CONFIG_TEXT.unknownKey.replace("%s", key));
		}
	}
	return resolved;
}

function defaultCodelintConfig(): ResolvedCodelintConfig {
	const resolved: ResolvedCodelintConfig = {
		eslint: { enable: false, ignores: [] },
		jsonlint: { enable: false, ignores: [] },
		markdownlint: { enable: false, ignores: [] },
		stylelint: { enable: false, ignores: [] },
		yamllint: { enable: false, ignores: [] }
	};
	for (const name of LINTER_NAMES) {
		resolved[name] = { enable: true, ignores: [] };
	}
	return resolved;
}

export { defaultCodelintConfig, findConfigFile, loadCodelintConfig, resolveCodelintConfig };