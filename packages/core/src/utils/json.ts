import type { Node, ParseError } from "jsonc-parser";
import { SyntaxKind, applyEdits, createScanner, format as formatJsonc, parseTree, printParseErrorCode, stripComments } from "jsonc-parser";

interface JsonPosition {
	column: number
	line: number
}

interface JsonFormatError extends JsonPosition {
	message: string
}

interface JsonFormatResult {
	content: string
	errors: JsonFormatError[]
	hasComment: boolean
}

interface JsonFormatOptions {
	allowTrailingComma?: boolean
	sort?: boolean
}

const INDENT = "\t";

const JSONC_FORMAT_OPTIONS = {
	eol: "\n",
	insertSpaces: false,
	tabSize: 1
};

function offsetToPosition(text: string, offset: number): JsonPosition {
	const lines = text.slice(0, offset).split("\n");
	return {
		column: (lines[lines.length - 1] ?? "").length + 1,
		line: lines.length
	};
}

function hasJsonComment(text: string): boolean {
	return stripComments(text) !== text;
}

function getPropertyKey(node: Node): string {
	const key = node.children?.[0];
	return typeof key?.value === "string" ? key.value : "";
}

function serializeLeaf(node: Node, text: string): string {
	return text.slice(node.offset, node.offset + node.length);
}

function serializeNode(node: Node, text: string, depth: number, sort: boolean): string {
	const pad = INDENT.repeat(depth);
	if (node.type === "object") {
		const children = node.children ?? [];
		if (children.length === 0) {
			return "{}";
		}
		const properties = sort
			? [...children].sort((a, b) => {
				const left = getPropertyKey(a);
				const right = getPropertyKey(b);
				return left < right ? -1 : left > right ? 1 : 0;
			})
			: children;
		const items = properties.map(property => {
			const key = property.children?.[0];
			const value = property.children?.[1];
			const serialized = value ? serializeNode(value, text, depth + 1, sort) : "null";
			const keyText = key ? serializeLeaf(key, text) : JSON.stringify(getPropertyKey(property));
			return `${pad}${INDENT}${keyText}: ${serialized}`;
		});
		return `{\n${items.join(",\n")}\n${pad}}`;
	}
	if (node.type === "array") {
		const children = node.children ?? [];
		if (children.length === 0) {
			return "[]";
		}
		const items = children.map(child => `${pad}${INDENT}${serializeNode(child, text, depth + 1, sort)}`);
		return `[\n${items.join(",\n")}\n${pad}]`;
	}
	return serializeLeaf(node, text);
}

function formatWithComments(text: string): string {
	const range = { length: text.length, offset: 0 };
	return applyEdits(text, formatJsonc(text, range, JSONC_FORMAT_OPTIONS)).replace(/[\r\n]+$/, "");
}

function findTrailingCommaOffsets(text: string): number[] {
	const scanner = createScanner(text, true);
	const offsets: number[] = [];
	let previousCommaOffset: number | null = null;
	let token = scanner.scan();
	while (token !== SyntaxKind.EOF) {
		if (previousCommaOffset !== null && (token === SyntaxKind.CloseBraceToken || token === SyntaxKind.CloseBracketToken)) {
			offsets.push(previousCommaOffset);
		}
		previousCommaOffset = token === SyntaxKind.CommaToken ? scanner.getTokenOffset() : null;
		token = scanner.scan();
	}
	return offsets;
}

function removeTrailingCommas(text: string, offsets: number[]): string {
	return applyEdits(text, offsets.map(offset => ({
		content: "",
		length: 1,
		offset
	})));
}

function formatJson(text: string, options: JsonFormatOptions = {}): JsonFormatResult {
	const allowTrailingComma = options.allowTrailingComma ?? false;
	const parseErrors: ParseError[] = [];
	const root = parseTree(text, parseErrors, {
		allowTrailingComma,
		disallowComments: false
	});
	if (parseErrors.length > 0) {
		if (!allowTrailingComma) {
			const offsets = findTrailingCommaOffsets(text);
			if (offsets.length > 0) {
				const cleaned = removeTrailingCommas(text, offsets);
				const cleanedErrors: ParseError[] = [];
				const cleanedRoot = parseTree(cleaned, cleanedErrors, {
					allowTrailingComma: false,
					disallowComments: false
				});
				if (cleanedErrors.length === 0 && cleanedRoot) {
					const hasCommentValue = hasJsonComment(cleaned);
					const sort = options.sort ?? !hasCommentValue;
					return {
						content: hasCommentValue ? formatWithComments(cleaned) : serializeNode(cleanedRoot, cleaned, 0, sort),
						errors: offsets.map(offset => {
							const { column, line } = offsetToPosition(text, offset);
							return {
								column,
								line,
								message: "JSON 不允许尾随逗号"
							};
						}),
						hasComment: hasCommentValue
					};
				}
			}
		}
		return {
			content: text,
			errors: parseErrors.map(error => {
				const { column, line } = offsetToPosition(text, error.offset);
				return {
					column,
					line,
					message: printParseErrorCode(error.error)
				};
			}),
			hasComment: false
		};
	}
	if (!root) {
		return {
			content: text,
			errors: [{ column: 1, line: 1, message: "内容为空" }],
			hasComment: false
		};
	}
	const hasComment = hasJsonComment(text);
	const sort = options.sort ?? !hasComment;
	return {
		content: hasComment ? formatWithComments(text) : serializeNode(root, text, 0, sort),
		errors: [],
		hasComment
	};
}

export type { JsonFormatError, JsonFormatOptions, JsonFormatResult, JsonPosition };
export { formatJson, hasJsonComment, offsetToPosition };