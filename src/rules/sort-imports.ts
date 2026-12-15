import type { Rule } from "eslint";
import type { ImportDeclaration, ImportSpecifier } from "estree";

import { compareKeys } from "./shared";

type GroupName = "external-type-builtin"
	| "external-type-scoped"
	| "external-type-plain"
	| "external-value-builtin"
	| "external-value-scoped"
	| "external-value-plain"
	| "internal-type-alias"
	| "internal-type-relative"
	| "internal-value-alias"
	| "internal-value-relative"
	| "style";

type SpecifierNode = ImportSpecifier & {
	importKind?: "type" | "value"
};

type DeclarationNode = ImportDeclaration & {
	importKind?: "type" | "value"
	specifiers: Array<SpecifierNode | ImportDeclaration["specifiers"][number]>
};

interface ImportStatement {
	group: number
	key: string
	text: string
}

const GROUP_INDEX: Record<GroupName, number> = {
	"external-type-builtin": 0,
	"external-type-plain": 2,
	"external-type-scoped": 1,
	"external-value-builtin": 3,
	"external-value-plain": 5,
	"external-value-scoped": 4,
	"internal-type-alias": 6,
	"internal-type-relative": 7,
	"internal-value-alias": 8,
	"internal-value-relative": 9,
	"style": 10
};

const EXTERNAL_LAST_GROUP = GROUP_INDEX["external-value-plain"];

const SIDE_EFFECT_PATTERN = /^import\s+["']/;
const DIRECTIVE_PATTERN = /^use (?:client|server)$/;

function resolveGroup(specifier: string, kind: "type" | "value" | "style"): GroupName {
	if (kind === "style") {
		return "style";
	}
	if (specifier.startsWith("node:")) {
		return kind === "type" ? "external-type-builtin" : "external-value-builtin";
	}
	if (specifier.startsWith("@/")) {
		return kind === "type" ? "internal-type-alias" : "internal-value-alias";
	}
	if (specifier.startsWith("./") || specifier.startsWith("../")) {
		return kind === "type" ? "internal-type-relative" : "internal-value-relative";
	}
	if (specifier.startsWith("@")) {
		return kind === "type" ? "external-type-scoped" : "external-value-scoped";
	}
	return kind === "type" ? "external-type-plain" : "external-value-plain";
}

function getIdentifierName(node: ImportSpecifier["imported"]): string {
	return node.type === "Identifier" ? node.name : String(node.value);
}

function memberName(specifier: SpecifierNode): string {
	const imported = getIdentifierName(specifier.imported);
	const local = specifier.local.name;
	return imported === local ? imported : `${imported} as ${local}`;
}

function getKind(declaration: DeclarationNode, text: string): "type" | "value" | "style" {
	if (declaration.importKind === "type") {
		return "type";
	}
	if (SIDE_EFFECT_PATTERN.test(text.trim())) {
		return "style";
	}
	return "value";
}

function renderBlock(statements: ImportStatement[]): string {
	const sorted = [...statements].sort((left, right) => left.group - right.group || compareKeys(left.key, right.key));
	const lines: string[] = [];
	let section = -1;
	for (const statement of sorted) {
		const next = statement.group <= EXTERNAL_LAST_GROUP ? 0 : 1;
		if (section !== -1 && next !== section) {
			lines.push("");
		}
		lines.push(statement.text);
		section = next;
	}
	return lines.join("\n");
}

export const sortImportsRule: Rule.RuleModule = {
	meta: {
		docs: {
			description: "按照约定对 import 语句分组并排序，同时拆分混合的 type 成员"
		},
		fixable: "code",
		messages: {
			sort: "import 语句顺序不符合规范"
		},
		schema: [],
		type: "layout"
	},
	create(context) {
		return {
			Program(program) {
				const sourceCode = context.sourceCode;
				const declarations: DeclarationNode[] = [];
				for (const node of program.body) {
					if (node.type === "ImportDeclaration") {
						declarations.push(node);
						continue;
					}
					const directive = (node as { directive?: string }).directive;
					if (
						node.type === "ExpressionStatement"
						&& declarations.length === 0
						&& typeof directive === "string"
						&& DIRECTIVE_PATTERN.test(directive)
					) {
						continue;
					}
					break;
				}
				if (declarations.length === 0) {
					return;
				}
				const first = declarations[0];
				const last = declarations[declarations.length - 1];
				const blockStart = sourceCode.getRange(first)[0];
				const blockEnd = sourceCode.getRange(last)[1];
				const lastLoc = sourceCode.getLoc(last);
				const hasComments = sourceCode.getAllComments().some(comment => {
					const [commentStart, commentEnd] = sourceCode.getRange(comment);
					const inside = commentStart >= blockStart && commentEnd <= blockEnd;
					const commentLoc = sourceCode.getLoc(comment);
					const trailing = commentStart >= blockEnd && commentLoc.start.line === lastLoc.end.line;
					return inside || trailing;
				});
				if (hasComments) {
					return;
				}
				const statements: ImportStatement[] = [];
				for (const declaration of declarations) {
					const text = sourceCode.getText(declaration);
					const kind = getKind(declaration, text);
					const specifier = declaration.source.value;
					const group = GROUP_INDEX[resolveGroup(String(specifier), kind)];
					const key = String(specifier).toLowerCase();
					const typeSpecifiers = declaration.specifiers.filter((item): item is SpecifierNode => item.type === "ImportSpecifier" && (item as SpecifierNode).importKind === "type");
					if (declaration.importKind !== "type" && typeSpecifiers.length > 0) {
						const typeNames = typeSpecifiers.map(memberName);
						const quoted = sourceCode.getText(declaration.source);
						const semicolon = text.trimEnd().endsWith(";") ? ";" : "";
						const trailer = `from ${quoted}${semicolon}`;
						const typeGroup = GROUP_INDEX[resolveGroup(String(specifier), "type")];
						statements.push({
							group: typeGroup,
							key,
							text: `import type { ${typeNames.join(", ")} } ${trailer}`
						});
						const valueSpecifiers = declaration.specifiers.filter((item): item is SpecifierNode => item.type === "ImportSpecifier" && (item as SpecifierNode).importKind !== "type");
						const defaultSpecifier = declaration.specifiers.find(item => item.type === "ImportDefaultSpecifier");
						const binding = defaultSpecifier ? defaultSpecifier.local.name : null;
						if (valueSpecifiers.length > 0) {
							const names = valueSpecifiers.map(memberName);
							const prefix = binding === null ? "" : `${binding}, `;
							statements.push({
								group,
								key,
								text: `import ${prefix}{ ${names.join(", ")} } ${trailer}`
							});
						} else if (binding !== null) {
							statements.push({
								group,
								key,
								text: `import ${binding} ${trailer}`
							});
						}
					} else {
						statements.push({ group, key, text });
					}
				}
				const updated = renderBlock(statements);
				const original = sourceCode.text.slice(blockStart, blockEnd);
				if (updated === original) {
					return;
				}
				context.report({
					loc: sourceCode.getLoc(first),
					messageId: "sort",
					fix: fixer => fixer.replaceTextRange([blockStart, blockEnd], updated)
				});
			}
		};
	}
};