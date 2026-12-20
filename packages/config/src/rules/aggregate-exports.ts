import type { Rule } from "eslint";
import type { ExportNamedDeclaration, Pattern, Program } from "estree";

import { compareNames } from "./shared";

type ExportKind = "type" | "value";

interface ExportName {
	exported: string
	kind: ExportKind
	local: string
	text: string
}

interface ExportCandidate {
	names: ExportName[]
	node: ExportNamedDeclaration
	range: [number, number]
}

interface DeclarationNode {
	declarations?: Array<{ id: Pattern }>
	id?: { name?: string } | null
	range?: [number, number]
	type: string
}

interface SpecifierNode {
	exportKind?: string
	exported?: { name?: string; value?: string }
	local?: { name?: string }
}

const MAX_INLINE_LENGTH = 100;
const IDENTIFIER_PATTERN = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const TYPE_DECLARATION_TYPES = new Set(["TSInterfaceDeclaration", "TSTypeAliasDeclaration"]);

function collectPatternNames(pattern: Pattern, names: string[]): void {
	switch (pattern.type) {
		case "Identifier": {
			names.push(pattern.name);
			break;
		}
		case "ObjectPattern": {
			for (const property of pattern.properties) {
				if (property.type === "RestElement") {
					collectPatternNames(property.argument, names);
					continue;
				}
				collectPatternNames(property.value, names);
			}
			break;
		}
		case "ArrayPattern": {
			for (const element of pattern.elements) {
				if (element) {
					collectPatternNames(element, names);
				}
			}
			break;
		}
		case "AssignmentPattern": {
			collectPatternNames(pattern.left, names);
			break;
		}
		case "RestElement": {
			collectPatternNames(pattern.argument, names);
			break;
		}
		default: {
			break;
		}
	}
}

function getDeclarationNames(declaration: DeclarationNode): string[] {
	if (declaration.type === "VariableDeclaration" && declaration.declarations) {
		const names: string[] = [];
		for (const declarator of declaration.declarations) {
			collectPatternNames(declarator.id, names);
		}
		return names;
	}
	const name = declaration.id?.name;
	return typeof name === "string" ? [name] : [];
}

function getExportedName(node: { name?: string; value?: string } | undefined): string {
	if (!node) {
		return "";
	}
	if (typeof node.name === "string") {
		return node.name;
	}
	return typeof node.value === "string" ? node.value : "";
}

function buildName(local: string, exported: string, kind: ExportKind): ExportName {
	const isIdentifier = IDENTIFIER_PATTERN.test(exported);
	const alias = isIdentifier ? exported : `"${exported}"`;
	return {
		exported,
		kind,
		local,
		text: local === exported && isIdentifier ? local : `${local} as ${alias}`
	};
}

function getSpecifierNames(node: ExportNamedDeclaration): ExportName[] {
	const nodeKind = (node as { exportKind?: string }).exportKind;
	const specifiers = node.specifiers as unknown as SpecifierNode[];
	const names: ExportName[] = [];
	for (const specifier of specifiers) {
		const local = specifier.local?.name ?? "";
		const exported = getExportedName(specifier.exported);
		if (!local || !exported) {
			continue;
		}
		const isType = nodeKind === "type" || specifier.exportKind === "type";
		names.push(buildName(local, exported, isType ? "type" : "value"));
	}
	return names;
}

function renderStatement(prefix: string, names: string[]): string {
	const inline = `${prefix} { ${names.join(", ")} };`;
	if (inline.length <= MAX_INLINE_LENGTH) {
		return inline;
	}
	return [
		`${prefix} {`,
		...names.map((name, index) => index === names.length - 1 ? `\t${name}` : `\t${name},`),
		"};"
	].join("\n");
}

function sortNames(names: ExportName[]): ExportName[] {
	return [...names].sort((left, right) => compareNames(left.exported, right.exported));
}

function mergeRanges(ranges: Array<[number, number]>): Array<[number, number]> {
	const sorted = [...ranges].sort((left, right) => left[0] - right[0] || left[1] - right[1]);
	const merged: Array<[number, number]> = [];
	for (const range of sorted) {
		const last = merged[merged.length - 1];
		if (last && range[0] <= last[1]) {
			last[1] = Math.max(last[1], range[1]);
			continue;
		}
		merged.push([range[0], range[1]]);
	}
	return merged;
}

function expandRange(text: string, start: number, end: number): [number, number] {
	let lineStart = start;
	while (lineStart > 0 && text[lineStart - 1] !== "\n") {
		if (!/[ \t]/.test(text[lineStart - 1])) {
			break;
		}
		lineStart -= 1;
	}
	let lineEnd = end;
	while (lineEnd < text.length && text[lineEnd] !== "\n") {
		if (!/[ \t]/.test(text[lineEnd])) {
			return [start, end];
		}
		lineEnd += 1;
	}
	return [lineStart, lineEnd < text.length ? lineEnd + 1 : lineEnd];
}

function applyRanges(text: string, ranges: Array<[number, number]>): string {
	let result = "";
	let cursor = 0;
	for (const [start, end] of ranges) {
		result += text.slice(cursor, start);
		cursor = end;
	}
	return result + text.slice(cursor);
}

function applyEdits(text: string, edits: Array<[number, number, string]>): string {
	const sorted = [...edits].sort((left, right) => right[0] - left[0] || right[1] - left[1]);
	let result = text;
	for (const [start, end, value] of sorted) {
		result = result.slice(0, start) + value + result.slice(end);
	}
	return result;
}

function diffRange(oldText: string, newText: string): [number, number, string] {
	const maxPrefix = Math.min(oldText.length, newText.length);
	let prefix = 0;
	while (prefix < maxPrefix && oldText[prefix] === newText[prefix]) {
		prefix += 1;
	}
	const maxSuffix = Math.min(oldText.length - prefix, newText.length - prefix);
	let suffix = 0;
	while (suffix < maxSuffix && oldText[oldText.length - 1 - suffix] === newText[newText.length - 1 - suffix]) {
		suffix += 1;
	}
	return [prefix, oldText.length - suffix, newText.slice(prefix, newText.length - suffix)];
}

function collectCandidates(text: string, program: Program): ExportCandidate[] {
	const candidates: ExportCandidate[] = [];
	for (const node of program.body) {
		if (node.type !== "ExportNamedDeclaration" || !node.range) {
			continue;
		}
		const declaration = node.declaration as DeclarationNode | null | undefined;
		if (declaration) {
			const names = getDeclarationNames(declaration);
			if (names.length === 0) {
				continue;
			}
			const kind: ExportKind = TYPE_DECLARATION_TYPES.has(declaration.type) ? "type" : "value";
			candidates.push({
				names: names.map(name => buildName(name, name, kind)),
				node,
				range: [node.range[0], declaration.range?.[0] ?? node.range[0]]
			});
			continue;
		}
		if (node.source) {
			continue;
		}
		const names = getSpecifierNames(node);
		if (names.length === 0) {
			continue;
		}
		candidates.push({
			names,
			node,
			range: expandRange(text, node.range[0], node.range[1])
		});
	}
	return candidates;
}

function buildStatements(names: ExportName[]): string[] {
	const typeNames = names.filter(name => name.kind === "type");
	const valueNames = names.filter(name => name.kind === "value");
	const statements: string[] = [];
	const sortedTypeNames = sortNames(typeNames);
	const sortedValueNames = sortNames(valueNames);
	if (sortedTypeNames.length > 0) {
		statements.push(renderStatement("export type", sortedTypeNames.map(name => name.text)));
	}
	if (sortedValueNames.length > 0) {
		statements.push(renderStatement("export", sortedValueNames.map(name => name.text)));
	}
	return statements;
}

function collectUniqueNames(candidates: ExportCandidate[]): ExportName[] {
	const names = new Map<string, ExportName>();
	for (const candidate of candidates) {
		for (const name of candidate.names) {
			const key = `${name.kind}:${name.exported}`;
			if (!names.has(key)) {
				names.set(key, name);
			}
		}
	}
	return [...names.values()];
}

function findLocalDeclaration(program: Program, name: string): DeclarationNode | null {
	for (const node of program.body) {
		if (node.type.includes("Export")) {
			continue;
		}
		const declaration = node as unknown as DeclarationNode;
		const names = getDeclarationNames(declaration);
		if (names.length === 1 && names[0] === name) {
			return declaration;
		}
	}
	return null;
}

function inlineSingleExport(text: string, candidate: ExportCandidate, program: Program): string | null {
	if (candidate.node.declaration) {
		return null;
	}
	if (candidate.names.length !== 1) {
		return null;
	}
	const [name] = candidate.names;
	if (name.local !== name.exported || !IDENTIFIER_PATTERN.test(name.exported)) {
		return null;
	}
	const declaration = findLocalDeclaration(program, name.local);
	if (!declaration?.range) {
		return null;
	}
	const declarationKind: ExportKind = TYPE_DECLARATION_TYPES.has(declaration.type) ? "type" : "value";
	if (declarationKind !== name.kind) {
		return null;
	}
	const edits: Array<[number, number, string]> = [
		[declaration.range[0], declaration.range[0], "export "],
		[candidate.range[0], candidate.range[1], ""]
	];
	const trailing = /\s*$/.exec(text)?.[0] ?? "";
	return applyEdits(text, edits).replace(/^\s+/, "")
		.replace(/\s+$/, trailing);
}

function buildAggregatedText(text: string, candidates: ExportCandidate[], statements: string[]): string {
	const ranges = mergeRanges(candidates.map(candidate => candidate.range));
	const stripped = applyRanges(text, ranges).replace(/^\s+/, "")
		.replace(/\s+$/, "");
	const trailing = /\s*$/.exec(text)?.[0] ?? "";
	const prefix = stripped === "" ? "" : `${stripped}\n\n`;
	return `${prefix}${statements.join("\n")}${trailing}`;
}

export const aggregateExportsRule: Rule.RuleModule = {
	meta: {
		docs: {
			description: "统一 export 写法：单个导出直接写在声明上，多个导出提取到文件末尾并区分类型导出"
		},
		fixable: "code",
		messages: {
			aggregate: "export 应统一：单个导出直接写在声明上，多个导出提取到文件末尾并区分 type 与普通导出"
		},
		schema: [],
		type: "layout"
	},
	create(context) {
		return {
			Program(program) {
				const sourceCode = context.sourceCode;
				const text = sourceCode.text;
				const candidates = collectCandidates(text, program);
				const names = collectUniqueNames(candidates);
				if (names.length === 0) {
					return;
				}
				if (names.length === 1) {
					const newText = inlineSingleExport(text, candidates[0], program);
					if (newText === null || newText === text) {
						return;
					}
					const [start, end, replacement] = diffRange(text, newText);
					context.report({
						loc: sourceCode.getLoc(candidates[0].node),
						messageId: "aggregate",
						fix: fixer => fixer.replaceTextRange([start, end], replacement)
					});
					return;
				}
				const statements = buildStatements(names);
				if (statements.length === 0) {
					return;
				}
				const newText = buildAggregatedText(text, candidates, statements);
				if (newText === text) {
					return;
				}
				const [start, end, replacement] = diffRange(text, newText);
				context.report({
					loc: sourceCode.getLoc(candidates[0].node),
					messageId: "aggregate",
					fix: fixer => fixer.replaceTextRange([start, end], replacement)
				});
			}
		};
	}
};