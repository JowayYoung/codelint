import type { Node, ParseError } from "jsonc-parser";
import { parseTree, printParseErrorCode, stripComments } from "jsonc-parser";

export interface JsonPosition {
	column: number
	line: number
}

export interface JsonFormatError extends JsonPosition {
	message: string
}

export interface JsonFormatResult {
	content: string
	errors: JsonFormatError[]
	hasComment: boolean
}

const INDENT = "\t";

// 依据偏移量换算行列号
export function offsetToPosition(text: string, offset: number): JsonPosition {
	const lines = text.slice(0, offset).split("\n");
	return {
		column: (lines[lines.length - 1] ?? "").length + 1,
		line: lines.length
	};
}

// 判断文本中是否存在注释，用于跳过格式化避免丢失注释
export function hasJsonComment(text: string): boolean {
	return stripComments(text) !== text;
}

// 取属性节点的键名
function getPropertyKey(node: Node): string {
	const key = node.children?.[0];
	return typeof key?.value === "string" ? key.value : "";
}

// 序列化叶子节点：字符串走 JSON.stringify 保证转义正确，数字与字面量直接切原文保留原始写法
function serializeLeaf(node: Node, text: string): string {
	if (node.type === "string") {
		return JSON.stringify(String(node.value));
	}
	return text.slice(node.offset, node.offset + node.length);
}

// 序列化节点：对象与数组一律展开，字段按字母升序排列
function serializeNode(node: Node, text: string, depth: number): string {
	const pad = INDENT.repeat(depth);
	if (node.type === "object") {
		const children = node.children ?? [];
		if (children.length === 0) {
			return "{}";
		}
		const properties = [...children].sort((a, b) => {
			const left = getPropertyKey(a);
			const right = getPropertyKey(b);
			return left < right ? -1 : left > right ? 1 : 0;
		});
		const items = properties.map(property => {
			const value = property.children?.[1];
			const serialized = value ? serializeNode(value, text, depth + 1) : "null";
			return `${pad}${INDENT}${JSON.stringify(getPropertyKey(property))}: ${serialized}`;
		});
		return `{\n${items.join(",\n")}\n${pad}}`;
	}
	if (node.type === "array") {
		const children = node.children ?? [];
		if (children.length === 0) {
			return "[]";
		}
		const items = children.map(child => `${pad}${INDENT}${serializeNode(child, text, depth + 1)}`);
		return `[\n${items.join(",\n")}\n${pad}]`;
	}
	return serializeLeaf(node, text);
}

// 规范化 JSON：字段字母升序 + tab 缩进 + 对象与数组一律展开
export function formatJson(text: string): JsonFormatResult {
	const parseErrors: ParseError[] = [];
	const root = parseTree(text, parseErrors, { allowTrailingComma: false, disallowComments: false });
	if (parseErrors.length > 0) {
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
	return {
		// 保留原文件末尾是否有换行，避免和编辑器的 insert_final_newline 设置打架
		content: text.endsWith("\n") ? `${serializeNode(root, text, 0)}\n` : serializeNode(root, text, 0),
		errors: [],
		hasComment: hasJsonComment(text)
	};
}