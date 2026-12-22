import { existsSync, readFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { CONFIG_NAMES, LINTER_NAMES } from "@yangzw/codelint-config/names";
import { createJiti } from "jiti";
import { parse as parseYaml } from "yaml";

import type { CodelintConfig, LinterName, ResolvedCodelintConfig } from "../base";
import { CONFIG_TEXT } from "../langs";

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

function readConfigText(configPath: string): string {
	return readFileSync(configPath, "utf8").replace(/^\uFEFF/, "");
}

async function loadCodelintConfig(configPath: string): Promise<CodelintConfig> {
	const extension = extname(configPath).toLowerCase();
	if (extension === ".json") {
		return (JSON.parse(readConfigText(configPath)) ?? {}) as CodelintConfig;
	}
	if (extension === ".yaml") {
		return (parseYaml(readConfigText(configPath)) ?? {}) as CodelintConfig;
	}
	if (extension !== ".js" && extension !== ".ts") {
		throw new Error(CONFIG_TEXT.unsupportedFormat.replace("%s", extension));
	}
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

async function loadProjectConfig(cwd: string): Promise<ResolvedCodelintConfig> {
	const configPath = findConfigFile(cwd);
	if (!configPath) {
		return defaultCodelintConfig();
	}
	return resolveCodelintConfig(await loadCodelintConfig(configPath));
}

export {
	defaultCodelintConfig,
	findConfigFile,
	loadCodelintConfig,
	loadProjectConfig,
	resolveCodelintConfig
};