import type { Rule } from "eslint";

import type { DeclarationKind } from "./shared";
import { compareKeys, compareKinds } from "./shared";

interface ExportStatement {
	end: number
	endLine: number
	key: string
	kind: DeclarationKind
	lines: string[]
	rebuilt: string[]
	sortable: boolean
	start: number
	startLine: number
}

interface ExportParts {
	items: string[]
	prefix: string
	suffix: string
}

const SORTABLE_PATTERN = /^export\s+(?:type\s+)?(?:\*|\{)/;
const TYPE_PATTERN = /^export\s+type\b/;
const FROM_PATTERN = /from\s+["']([^"']+)["']/;
const ALIAS_PATTERN = /^(\S+)\s+as\s+(\S+)$/;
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

function specifierName(item: string): string {
	const text = item.startsWith("type ") ? item.slice(5).trim() : item;
	const alias = ALIAS_PATTERN.exec(text);
	return alias ? alias[2] : text;
}

function specifierKey(item: string): string {
	return specifierName(item).toLowerCase();
}

function shapeRank(name: string): number {
	if (/^[A-Z][A-Z0-9_]*$/.test(name)) {
		return 2;
	}
	if (/^[A-Z]/.test(name)) {
		return 0;
	}
	return 1;
}

function sortSpecifiers(items: string[]): string[] {
	return [...items].sort((left, right) => {
		const leftType = left.startsWith("type ") ? 0 : 1;
		const rightType = right.startsWith("type ") ? 0 : 1;
		if (leftType !== rightType) {
			return leftType - rightType;
		}
		const leftShape = shapeRank(specifierName(left));
		const rightShape = shapeRank(specifierName(right));
		if (leftShape !== rightShape) {
			return leftShape - rightShape;
		}
		return compareKeys(specifierKey(left), specifierKey(right));
	});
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

function rebuildExport(lines: string[], parts: ExportParts): string[] {
	if (parts.items.length === 0) {
		return lines;
	}
	const items = sortSpecifiers(parts.items);
	const separator = parts.suffix === "" || parts.suffix.startsWith(";") ? "" : " ";
	const suffix = `${separator}${parts.suffix}`;
	if (lines.length === 1) {
		return [`${parts.prefix} { ${items.join(", ")} }${suffix}`];
	}
	return [
		`${parts.prefix} {`,
		...items.map((item, index) => index === items.length - 1 ? `\t${item}` : `\t${item},`),
		`}${suffix}`
	];
}

function buildStatement(text: string, startLine: number, endLine: number): ExportStatement {
	const lines = text.split("\n");
	const sortable = SORTABLE_PATTERN.test(text.trim());
	const parts = parseExport(text);
	const kind: DeclarationKind = TYPE_PATTERN.test(text.trim()) ? "type" : "value";
	const from = FROM_PATTERN.exec(text);
	const key = from
		? from[1].toLowerCase()
		: parts && parts.items.length > 0
			? specifierKey(sortSpecifiers(parts.items)[0])
			: "";
	return {
		end: 0,
		endLine,
		key,
		kind,
		lines,
		rebuilt: parts ? rebuildExport(lines, parts) : lines,
		sortable,
		start: 0,
		startLine
	};
}

export const sortExportsRule: Rule.RuleModule = {
	meta: {
		docs: {
			description: "按照约定对 export 语句及其成员排序"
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
					const ordered = sortable
						? [...group].sort((left, right) => compareKinds(left.kind, right.kind) || compareKeys(left.key, right.key))
						: group;
					const output: string[] = [];
					for (const statement of ordered) {
						output.push(...sortable ? statement.rebuilt : statement.lines);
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