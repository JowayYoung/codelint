import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CONFIG_NAMES } from "@yangzw/codelint-config/names";

import type { ConfigFormat } from "./templates";
import { renderTemplate, FILE_NAMES, TYPE_SOURCES } from "./templates";

interface DeployOptions {
	force?: boolean
	root?: string
}

interface DeployResult {
	created: boolean
	format: ConfigFormat
	path: string
}

const FORMAT_BY_FILE_NAME: Record<string, ConfigFormat> = Object.fromEntries(
	Object.entries(FILE_NAMES).map(([format, name]) => [name, format as ConfigFormat])
);

function findProjectRoot(): string {
	const initCwd = process.env.INIT_CWD;
	if (initCwd) {
		const root = resolve(initCwd);
		if (existsSync(join(root, "package.json"))) {
			return root;
		}
	}
	let dir = dirname(fileURLToPath(import.meta.url));
	let outermost = "";
	while (true) {
		const parent = dirname(dir);
		if (parent === dir) {
			break;
		}
		if (basename(dir) === "node_modules") {
			outermost = dir;
		}
		dir = parent;
	}
	return outermost ? dirname(outermost) : process.cwd();
}

function detectFormat(root: string): ConfigFormat {
	if (existsSync(join(root, "tsconfig.json"))) {
		return "ts";
	}
	const manifestPath = join(root, "package.json");
	if (existsSync(manifestPath)) {
		try {
			const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { type?: string };
			return manifest.type === "module" ? "js" : "json";
		} catch {
			return "json";
		}
	}
	return "yaml";
}

function detectFileFormat(filePath: string): ConfigFormat {
	return FORMAT_BY_FILE_NAME[basename(filePath).toLowerCase()] ?? "ts";
}

function findExistingConfig(root: string): string | null {
	for (const name of CONFIG_NAMES) {
		const file = join(root, name);
		if (existsSync(file)) {
			return file;
		}
	}
	return null;
}

function resolveTypeSource(root: string): string | null {
	for (const name of TYPE_SOURCES) {
		if (existsSync(join(root, "node_modules", ...name.split("/")))) {
			return name;
		}
	}
	return null;
}

function deployConfig(options: DeployOptions = {}): DeployResult {
	const root = options.root ? resolve(options.root) : findProjectRoot();
	const existing = findExistingConfig(root);
	if (existing && !options.force) {
		return {
			created: false,
			format: detectFileFormat(existing),
			path: existing
		};
	}
	const format = detectFormat(root);
	const path = join(root, FILE_NAMES[format]);
	writeFileSync(path, renderTemplate(format, resolveTypeSource(root)), "utf8");
	return {
		created: true,
		format,
		path
	};
}

export type { ConfigFormat, DeployOptions, DeployResult };
export { deployConfig, detectFormat, findProjectRoot, resolveTypeSource };