import type { LinterName } from "@yangzw/codelint-config/names";
import { basename, extname, matchesGlob } from "node:path";
import { LOCK_IGNORES } from "@yangzw/codelint-config/ignores";
import { LINTER_NAMES } from "@yangzw/codelint-config/names";

const FIELD_ORDER_FILES = ["package.json"];

const PLAINTEXT_EXTENSIONS = [".log", ".text", ".txt"];

const LINTER_ORDER: LinterName[] = ["eslint", "stylelint", "markdownlint", "jsonlint", "yamllint", "htmllint", "prettier"];

const LINTER_EXTENSIONS: Record<LinterName, string[]> = {
	eslint: [".cjs", ".cjsx", ".cts", ".ctsx", ".html", ".js", ".jsx", ".mjs", ".mjsx", ".mts", ".mtsx", ".ts", ".tsx", ".vue"],
	htmllint: [".html"],
	jsonlint: [".json", ".jsonc"],
	markdownlint: [".markdown", ".md"],
	prettier: [],
	stylelint: [".css", ".html", ".less", ".scss", ".vue"],
	yamllint: [".yaml", ".yml"]
};

const PRETTIER_EXTENSIONS = [".4dform", ".4dproject", "._js", ".avsc", ".bones", ".code-snippets", ".code-workspace", ".end.frag", ".es", ".es6", ".geojson", ".gltf", ".gql", ".graphql", ".graphqls", ".gs", ".handlebars", ".har", ".hbs", ".hta", ".htm", ".html.hl", ".hujson", ".ice", ".importmap", ".inc", ".jake", ".javascript", ".js.flow", ".jsb", ".jscad", ".jsfl", ".jslib", ".jsm", ".json-tmlanguage", ".json.example", ".json5", ".jspre", ".jss", ".livemd", ".mcmeta", ".mdown", ".mdwn", ".mdx", ".mjml", ".mkd", ".mkdn", ".mkdown", ".njs", ".pac", ".pcss", ".postcss", ".reek", ".ronn", ".rviz", ".sarif", ".scd", ".sjs", ".slnlaunch", ".ssjs", ".start.frag", ".sublime-build", ".sublime-color-scheme", ".sublime-commands", ".sublime-completions", ".sublime-keymap", ".sublime-macro", ".sublime-menu", ".sublime-mousemap", ".sublime-project", ".sublime-settings", ".sublime-syntax", ".sublime-theme", ".sublime-workspace", ".sublime_metrics", ".sublime_session", ".syntax", ".tact", ".tfstate", ".tfstate.backup", ".topojson", ".webapp", ".webmanifest", ".workbook", ".wxs", ".wxss", ".xht", ".xhtml", ".xsjs", ".xsjslib", ".yaml-tmlanguage", ".yaml.sed", ".yml.mysql", ".yy", ".yyp"];

const PRETTIER_FILENAMES = new Set([".all-contributorsrc", ".arcconfig", ".auto-changelog", ".babelrc", ".c8rc", ".clang-format", ".clang-tidy", ".clangd", ".gemrc", ".htmlhintrc", ".imgbotconfig", ".jscsrc", ".jshintrc", ".jslintrc", ".lintstagedrc", ".nycrc", ".prettierrc", ".releaserc", ".secrets.baseline", ".stylelintrc", ".swcrc", ".tern-config", ".tern-project", ".watchmanconfig", "CITATION.cff", "Jakefile", "README", "contents.lr", "glide.lock", "pixi.lock"].map(name => name.toLowerCase()));

function isLinterFile(linter: LinterName, filePath: string): boolean {
	if (linter === "prettier") {
		return isPrettierFile(filePath);
	}
	const extensions = LINTER_EXTENSIONS[linter];
	const lower = filePath.toLowerCase();
	return extensions.some(extension => lower.endsWith(extension));
}

function isPrettierScope(filePath: string): boolean {
	if (PLAINTEXT_EXTENSIONS.includes(extname(filePath).toLowerCase())) {
		return false;
	}
	return LINTER_NAMES.every(name => name === "prettier" || !isLinterFile(name, filePath));
}

function isPrettierFile(filePath: string): boolean {
	if (!isPrettierScope(filePath)) {
		return false;
	}
	const lower = filePath.toLowerCase();
	const name = basename(lower);
	return PRETTIER_FILENAMES.has(name) || PRETTIER_EXTENSIONS.some(extension => lower.endsWith(extension));
}

function getLinterNamesForFile(filePath: string): LinterName[] {
	return LINTER_ORDER.filter(name => isLinterFile(name, filePath));
}

function isFormatTarget(filePath: string): boolean {
	if (!PLAINTEXT_EXTENSIONS.includes(extname(filePath).toLowerCase())) {
		return false;
	}
	return getLinterNamesForFile(filePath).length === 0;
}

function keepsFieldOrder(filePath: string): boolean {
	return FIELD_ORDER_FILES.includes(basename(filePath));
}

function isLockFile(filePath: string): boolean {
	return filePath.split(/[\\/]/).some(segment => LOCK_IGNORES.some(pattern => matchesGlob(segment, pattern)));
}

export type { LinterName };
export {
	getLinterNamesForFile,
	isFormatTarget,
	isLinterFile,
	isLockFile,
	isPrettierFile,
	isPrettierScope,
	keepsFieldOrder,
	LINTER_NAMES,
	LINTER_ORDER
};