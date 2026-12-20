import type { Rule } from "eslint";

import type { DeclarationKind } from "./shared";
import { compareKeys, compareKinds, compareNames } from "./shared";

interface ExportPart {
	key: string
	kind: DeclarationKind
	lines: string[]
}

interface ExportStatement {
	end: number
	endLine: number
	lines: string[]
	parts: ExportPart[]
	sortable: boolean
	start: number
	startLine: number
}

interface ExportParts {
	items: string[]
	prefix: string
	suffix: string
}

interface PartOptions {
	kind: DeclarationKind
	multiline: boolean
	prefix: string
	sourceKey: string
	suffix: string
}

const SORTABLE_PATTERN = /^export\s+(?:type\s+)?(?:\*|\{)/;
const TYPE_PATTERN = /^export\s+type\b/;
const FROM_PATTERN = /from\s+["']([^"']+)["']/;
const ALIAS_PATTERN = /^(\S+)\s+as\s+(\S+)$/;
const INLINE_TYPE_PATTERN = /^type\s+(?!as\b)/;
const EXPORT_NODE_TYPES = new Set([
	"ExportAllDeclaration",
	"ExportDefaultDeclaration",
	"ExportNamedDeclaration",
	"TSExportAssignment",
	"TSNamespaceExportDeclaration"
]);

function findBraceEnd(text: string, open: number): number {
	let depth = 0;
	for (let index = open; index < text.length; index += 1) {
		if (text[index] === "{") {
			depth += 1;
		} else if (text[index] === "}") {
			depth -= 1;
			if (depth === 0) {
				return index;
			}
		}
	}
	return -1;
}

function splitSpecifiers(content: string): string[] {
	const items: string[] = [];
	let depth = 0;
	let current = "";
	for (const char of content) {
		if (char === "{" || char === "(" || char === "[") {
			depth += 1;
		} else if (char === "}" || char === ")" || char === "]") {
			depth -= 1;
		}
		if (char === "," && depth === 0) {
			items.push(current);
			current = "";
			continue;
		}
		current += char;
	}
	items.push(current);
	return items.map(item => item.trim()).filter(item => item !== "");
}

function isInlineType(item: string): boolean {
	return INLINE_TYPE_PATTERN.test(item);
}

function stripInlineType(item: string): string {
	return isInlineType(item) ? item.slice(5).trim() : item;
}

function specifierName(item: string): string {
	const text = stripInlineType(item);
	const alias = ALIAS_PATTERN.exec(text);
	return alias ? alias[2] : text;
}

function specifierKey(item: string): string {
	return specifierName(item).toLowerCase();
}

function sortSpecifiers(items: string[]): string[] {
	return [...items].sort((left, right) => compareNames(specifierName(left), specifierName(right)));
}

function parseExport(text: string): ExportParts | null {
	const trimmed = text.trimStart();
	const prefixMatch = /^export\s+(?:type\s+)?/.exec(trimmed);
	if (!prefixMatch) {
		return null;
	}
	const prefix = prefixMatch[0].trim();
	const braceOpen = text.indexOf("{");
	if (braceOpen === -1) {
		return {
			items: [],
			prefix,
			suffix: trimmed.slice(prefix.length).trim()
		};
	}
	const braceEnd = findBraceEnd(text, braceOpen);
	if (braceEnd === -1) {
		return null;
	}
	return {
		items: splitSpecifiers(text.slice(braceOpen + 1, braceEnd)),
		prefix,
		suffix: text.slice(braceEnd + 1).trim()
	};
}

function renderLines(prefix: string, items: string[], suffix: string, multiline: boolean): string[] {
	if (!multiline) {
		return [`${prefix} { ${items.join(", ")} }${suffix}`];
	}
	return [
		`${prefix} {`,
		...items.map((item, index) => index === items.length - 1 ? `\t${item}` : `\t${item},`),
		`}${suffix}`
	];
}

function buildPart(items: string[], options: PartOptions): ExportPart {
	const sorted = sortSpecifiers(items);
	return {
		key: options.sourceKey === "" ? specifierKey(sorted[0]) : options.sourceKey,
		kind: options.kind,
		lines: renderLines(options.prefix, sorted, options.suffix, options.multiline)
	};
}

function buildStatement(text: string, startLine: number, endLine: number): ExportStatement {
	const lines = text.split("\n");
	const sortable = SORTABLE_PATTERN.test(text.trim());
	const statement: ExportStatement = {
		end: 0,
		endLine,
		lines,
		parts: [{ key: "", kind: "value", lines }],
		sortable,
		start: 0,
		startLine
	};
	const parsed = parseExport(text);
	if (!sortable || parsed === null) {
		return statement;
	}
	const trimmed = text.trim();
	const from = FROM_PATTERN.exec(text);
	const sourceKey = from ? from[1].toLowerCase() : "";
	const suffix = `${parsed.suffix === "" || parsed.suffix.startsWith(";") ? "" : " "}${parsed.suffix}`;
	if (parsed.items.length === 0) {
		const kind: DeclarationKind = TYPE_PATTERN.test(trimmed) ? "type" : "value";
		statement.parts = [{ key: sourceKey, kind, lines }];
		return statement;
	}
	const multiline = lines.length > 1;
	if (TYPE_PATTERN.test(trimmed)) {
		statement.parts = [buildPart(parsed.items, {
			kind: "type",
			multiline,
			prefix: parsed.prefix,
			sourceKey,
			suffix
		})];
		return statement;
	}
	const typeItems = parsed.items.filter(isInlineType).map(stripInlineType);
	const valueItems = parsed.items.filter(item => !isInlineType(item));
	const parts: ExportPart[] = [];
	if (typeItems.length > 0) {
		parts.push(buildPart(typeItems, {
			kind: "type",
			multiline,
			prefix: "export type",
			sourceKey,
			suffix
		}));
	}
	if (valueItems.length > 0) {
		parts.push(buildPart(valueItems, {
			kind: "value",
			multiline,
			prefix: parsed.prefix,
			sourceKey,
			suffix
		}));
	}
	statement.parts = parts;
	return statement;
}

export const sortExportsRule: Rule.RuleModule = {
	meta: {
		docs: {
			description: "按照约定对 export 语句及其成员排序，并拆分混合的 type 成员"
		},
		fixable: "code",
		messages: {
			sort: "export 语句顺序不符合规范"
		},
		schema: [],
		type: "layout"
	},
	create(context) {
		return {
			Program(program) {
				const sourceCode = context.sourceCode;
				const statements: ExportStatement[] = [];
				for (const node of program.body) {
					if (!EXPORT_NODE_TYPES.has(node.type)) {
						continue;
					}
					const text = sourceCode.getText(node);
					const loc = sourceCode.getLoc(node);
					const range = sourceCode.getRange(node);
					const statement = buildStatement(text, loc.start.line, loc.end.line);
					statement.start = range[0];
					statement.end = range[1];
					statements.push(statement);
				}
				if (statements.length === 0) {
					return;
				}
				const comments = sourceCode.getAllComments();
				let index = 0;
				while (index < statements.length) {
					const group: ExportStatement[] = [statements[index]];
					index += 1;
					while (index < statements.length && statements[index].startLine === group[group.length - 1].endLine + 1) {
						group.push(statements[index]);
						index += 1;
					}
					const groupStart = group[0].start;
					const groupEnd = group[group.length - 1].end;
					const hasComments = comments.some(comment => {
						const [commentStart, commentEnd] = sourceCode.getRange(comment);
						const inside = commentStart >= groupStart && commentEnd <= groupEnd;
						const commentLoc = sourceCode.getLoc(comment);
						const trailing = commentStart >= groupEnd && commentLoc.start.line === group[group.length - 1].endLine;
						return inside || trailing;
					});
					if (hasComments) {
						continue;
					}
					const sortable = group.every(statement => statement.sortable);
					const output: string[] = [];
					if (sortable) {
						const parts = group.flatMap(statement => statement.parts)
							.sort((left, right) => compareKinds(left.kind, right.kind) || compareKeys(left.key, right.key));
						for (const part of parts) {
							output.push(...part.lines);
						}
					} else {
						for (const statement of group) {
							output.push(...statement.lines);
						}
					}
					const updated = output.join("\n");
					const original = sourceCode.text.slice(groupStart, groupEnd);
					if (updated === original) {
						continue;
					}
					context.report({
						loc: sourceCode.getLocFromIndex(groupStart),
						messageId: "sort",
						fix: fixer => fixer.replaceTextRange([groupStart, groupEnd], updated)
					});
				}
			}
		};
	}
};