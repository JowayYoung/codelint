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

async function formatYaml(text: string): Promise<YamlFormatResult> {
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
	for (const doc of docs) {
		if (!hasYamlComment(doc)) {
			sortDocument(doc);
		}
	}
	const middle = docs.map(doc => doc.toString(YAML_OPTIONS)).join("---\n");
	const formatted = await format(middle, PRETTIER_OPTIONS);
	const content = stripTrailingNewlines(formatted);
	return { content, errors, warnings };
}

export type { YamlFormatError, YamlFormatResult, YamlPosition };
export { formatYaml };