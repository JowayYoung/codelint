import type { Document, Pair, YAMLMap } from "yaml";
import type { YAMLError } from "yaml";
import { format } from "prettier";
import { parseAllDocuments, visit } from "yaml";

import { stripTrailingNewlines } from "./text";

interface YamlPosition {
	column: number
	line: number
}

interface YamlFormatError extends YamlPosition {
	message: string
}

interface YamlFormatResult {
	content: string
	errors: YamlFormatError[]
	warnings: YamlFormatError[]
}

interface YamlFormatOptions {
	format?: boolean
}

const YAML_OPTIONS = {
	indent: 2,
	lineWidth: 0,
	minContentWidth: 0
};

const PRETTIER_OPTIONS = {
	parser: "yaml",
	printWidth: 200,
	singleQuote: false,
	tabWidth: 2,
	trailingComma: "none" as const,
	useTabs: false
};

function getPairKey(pair: Pair): string {
	const key = pair.key as { value?: unknown } | null;
	if (key && typeof key === "object" && "value" in key) {
		return String(key.value);
	}
	return "";
}

function comparePairs(a: Pair, b: Pair): number {
	const left = getPairKey(a);
	const right = getPairKey(b);
	return left < right ? -1 : left > right ? 1 : 0;
}

function collectMaps(doc: Document): YAMLMap[] {
	const maps: YAMLMap[] = [];
	visit(doc, {
		Map: (key, node) => {
			maps.push(node);
		}
	});
	return maps;
}

function isCommentPresent(comment: string | null | undefined): boolean {
	return typeof comment === "string" && comment.length > 0;
}

function hasYamlComment(doc: Document): boolean {
	if (isCommentPresent(doc.comment) || isCommentPresent(doc.commentBefore)) {
		return true;
	}
	let found = false;
	visit(doc, {
		Node: (key, node) => {
			if (isCommentPresent(node.comment) || isCommentPresent(node.commentBefore)) {
				found = true;
			}
		}
	});
	return found;
}

function hasYamlReference(doc: Document): boolean {
	let found = false;
	visit(doc, {
		Alias: () => {
			found = true;
		},
		Node: (key, node) => {
			if ("anchor" in node && typeof node.anchor === "string" && node.anchor.length > 0) {
				found = true;
			}
		}
	});
	if (found) {
		return true;
	}
	for (const map of collectMaps(doc)) {
		if (map.items.some(pair => getPairKey(pair) === "<<")) {
			return true;
		}
	}
	return false;
}

function canSortDocument(doc: Document): boolean {
	return !hasYamlComment(doc) && !hasYamlReference(doc);
}

function sortDocument(doc: Document): void {
	for (const map of collectMaps(doc)) {
		map.items.sort(comparePairs);
	}
}

function toPosition(error: YAMLError): YamlFormatError {
	const pos = error.linePos?.[0];
	return {
		column: pos?.col ?? 1,
		line: pos?.line ?? 1,
		message: error.message
	};
}

function toError(error: unknown): YamlFormatError {
	const location = error as { loc?: { start?: { column?: number; line?: number } }; message?: string };
	return {
		column: location?.loc?.start?.column ?? 1,
		line: location?.loc?.start?.line ?? 1,
		message: error instanceof Error ? error.message.split("\n")[0] : String(error)
	};
}

async function formatYaml(text: string, options: YamlFormatOptions = {}): Promise<YamlFormatResult> {
	const docs = parseAllDocuments(text, { prettyErrors: true, uniqueKeys: true });
	const errors: YamlFormatError[] = [];
	const warnings: YamlFormatError[] = [];
	for (const doc of docs) {
		for (const error of doc.errors) {
			errors.push(toPosition(error));
		}
		for (const warning of doc.warnings) {
			warnings.push(toPosition(warning));
		}
	}
	if (errors.length > 0) {
		return { content: text, errors, warnings };
	}
	if (options.format === false) {
		return { content: text, errors, warnings };
	}
	try {
		for (const doc of docs) {
			if (canSortDocument(doc)) {
				sortDocument(doc);
			}
		}
		const middle = docs.map(doc => doc.toString(YAML_OPTIONS)).join("");
		const formatted = await format(middle, PRETTIER_OPTIONS);
		const content = stripTrailingNewlines(formatted);
		return { content, errors, warnings };
	} catch(error) {
		return { content: text, errors: [...errors, toError(error)], warnings };
	}
}

export type { YamlFormatError, YamlFormatOptions, YamlFormatResult, YamlPosition };
export { formatYaml };