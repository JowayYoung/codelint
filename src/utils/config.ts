import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createJiti } from "jiti";

import type { CodelintConfig, LinterName, ResolvedCodelintConfig } from "../core";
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

function createConfig(enable: boolean): ResolvedCodelintConfig {
	return {
		eslint: { enable, ignores: [] },
		htmllint: { enable, ignores: [] },
		jsonlint: { enable, ignores: [] },
		markdownlint: { enable, ignores: [] },
		prettier: { enable, ignores: [] },
		stylelint: { enable, ignores: [] },
		yamllint: { enable, ignores: [] }
	};
}

function resolveCodelintConfig(config: CodelintConfig): ResolvedCodelintConfig {
	const resolved = createConfig(false);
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

function defaultCodelintConfig(): ResolvedCodelintConfig {
	return createConfig(true);
}

export { defaultCodelintConfig, findConfigFile, loadCodelintConfig, resolveCodelintConfig };