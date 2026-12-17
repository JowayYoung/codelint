import { existsSync, statSync } from "node:fs";
import { basename, isAbsolute, join, relative, resolve, sep } from "node:path";
import Ignore from "ignore";
import { glob } from "tinyglobby";

import type { LinterName, ResolvedCodelintConfig } from "./types";

const BUILTIN_IGNORES = [
	".git",
	".next",
	"coverage",
	"dist",
	"dist-vscode",
	"node_modules"
];

const LINTER_NAMES: LinterName[] = ["eslint", "htmllint", "jsonlint", "markdownlint", "prettier", "stylelint", "yamllint"];

const LINTER_ORDER: LinterName[] = ["eslint", "stylelint", "markdownlint", "jsonlint", "yamllint", "htmllint", "prettier"];

const DEFAULT_IGNORES: Record<LinterName, string[]> = {
	eslint: [],
	htmllint: [],
	jsonlint: ["*.min.json", "composer.lock", "package-lock.json"],
	markdownlint: [],
	prettier: ["*.lock", "*.lockb", "go.sum", "npm-shrinkwrap.json"],
	stylelint: [],
	yamllint: ["bun.lock", "pnpm-lock.yaml"]
};

const FIELD_ORDER_FILES = ["package.json"];

const LINTER_EXTENSIONS: Record<LinterName, string[]> = {
	eslint: [".cjs", ".cjsx", ".cts", ".ctsx", ".html", ".js", ".jsx", ".mjs", ".mjsx", ".mts", ".mtsx", ".ts", ".tsx", ".vue"],
	htmllint: [".html"],
	jsonlint: [".json", ".jsonc"],
	markdownlint: [".markdown", ".md"],
	prettier: [],
	stylelint: [".css", ".html", ".less", ".scss", ".vue"],
	yamllint: [".yaml", ".yml"]
};

const LINTER_PATTERNS: Record<LinterName, string[]> = {
	eslint: ["**/*.{cjs,cjsx,cts,ctsx,html,js,jsx,mjs,mjsx,mts,mtsx,ts,tsx,vue}"],
	htmllint: ["**/*.html"],
	jsonlint: ["**/*.{json,jsonc}"],
	markdownlint: ["**/*.{markdown,md}"],
	prettier: ["**/*"],
	stylelint: ["**/*.{css,html,less,scss,vue}"],
	yamllint: ["**/*.{yaml,yml}"]
};

const PRETTIER_EXTENSIONS = [".4dform", ".4dproject", "._js", ".avsc", ".bones", ".code-snippets", ".code-workspace", ".end.frag", ".es", ".es6", ".geojson", ".gltf", ".gql", ".graphql", ".graphqls", ".gs", ".handlebars", ".har", ".hbs", ".hta", ".htm", ".html.hl", ".hujson", ".ice", ".importmap", ".inc", ".jake", ".javascript", ".js.flow", ".jsb", ".jscad", ".jsfl", ".jslib", ".jsm", ".json-tmlanguage", ".json.example", ".json5", ".jspre", ".jss", ".livemd", ".mcmeta", ".mdown", ".mdwn", ".mdx", ".mir", ".mjml", ".mkd", ".mkdn", ".mkdown", ".njs", ".pac", ".pcss", ".postcss", ".reek", ".ronn", ".rviz", ".sarif", ".scd", ".sjs", ".slnlaunch", ".ssjs", ".start.frag", ".sublime-build", ".sublime-color-scheme", ".sublime-commands", ".sublime-completions", ".sublime-keymap", ".sublime-macro", ".sublime-menu", ".sublime-mousemap", ".sublime-project", ".sublime-settings", ".sublime-syntax", ".sublime-theme", ".sublime-workspace", ".sublime_metrics", ".sublime_session", ".syntax", ".tact", ".tfstate", ".tfstate.backup", ".topojson", ".webapp", ".webmanifest", ".workbook", ".wxs", ".wxss", ".xht", ".xhtml", ".xsjs", ".xsjslib", ".yaml-tmlanguage", ".yaml.sed", ".yml.mysql", ".yy", ".yyp"];

const PRETTIER_FILENAMES = [".all-contributorsrc", ".arcconfig", ".auto-changelog", ".babelrc", ".c8rc", ".clang-format", ".clang-tidy", ".clangd", ".gemrc", ".htmlhintrc", ".imgbotconfig", ".jscsrc", ".jshintrc", ".jslintrc", ".lintstagedrc", ".nycrc", ".prettierrc", ".releaserc", ".secrets.baseline", ".stylelintrc", ".swcrc", ".tern-config", ".tern-project", ".watchmanconfig", "CITATION.cff", "Jakefile", "README", "contents.lr", "glide.lock", "pixi.lock"];

interface FindFilesOptions {
	cwd: string
	ignores: string[]
	patterns: string[]
	targets?: string[]
}

function isLinterFile(linter: LinterName, filePath: string): boolean {
	if (linter === "prettier") {
		return isPrettierFile(filePath);
	}
	const extensions = LINTER_EXTENSIONS[linter];
	return extensions.some(extension => filePath.endsWith(extension));
}

function isPrettierScope(filePath: string): boolean {
	return LINTER_NAMES.every(name => name === "prettier" || !isLinterFile(name, filePath));
}

function isPrettierFile(filePath: string): boolean {
	if (!isPrettierScope(filePath)) {
		return false;
	}
	const lower = filePath.toLowerCase();
	const name = basename(lower);
	return PRETTIER_FILENAMES.includes(name) || PRETTIER_EXTENSIONS.some(extension => lower.endsWith(extension));
}

function getLinterNamesForFile(filePath: string): LinterName[] {
	return LINTER_NAMES.filter(name => isLinterFile(name, filePath));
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

function keepsFieldOrder(filePath: string): boolean {
	return FIELD_ORDER_FILES.includes(basename(filePath));
}

async function findFiles(options: FindFilesOptions): Promise<string[]> {
	const { cwd, ignores, patterns, targets } = options;
	const matcher = Ignore().add(ignores);
	const searchPatterns: string[] = [];
	const outsideFiles: string[] = [];
	for (const target of targets ?? []) {
		const absolute = resolve(cwd, target);
		if (!existsSync(absolute)) {
			continue;
		}
		const relativePath = relative(cwd, absolute);
		if (relativePath.startsWith("..") || isAbsolute(relativePath)) {
			outsideFiles.push(absolute);
			continue;
		}
		const normalized = (relativePath || ".").split(sep)
			.join("/");
		searchPatterns.push(statSync(absolute).isDirectory() ? `${normalized}/**/*` : normalized);
	}
	if (searchPatterns.length === 0 && outsideFiles.length === 0) {
		searchPatterns.push(...patterns);
	}
	const matched = await glob(searchPatterns, {
		cwd,
		dot: true,
		expandDirectories: true,
		ignore: BUILTIN_IGNORES.map(name => `**/${name}/**`),
		onlyFiles: true
	});
	const inside = matched
		.map(file => join(cwd, file))
		.filter(file => !matcher.ignores(relative(cwd, file).split(sep)
			.join("/")));
	return [...new Set([...inside, ...outsideFiles])].sort();
}

export type { FindFilesOptions };
export {
	findFiles,
	getLinterIgnores,
	getLinterNamesForFile,
	getPrettierIgnores,
	isLinterFile,
	isPrettierFile,
	isPrettierScope,
	keepsFieldOrder,
	LINTER_NAMES,
	LINTER_ORDER,
	LINTER_PATTERNS
};