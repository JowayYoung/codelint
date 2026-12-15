import type { Document, Pair, YAMLMap } from "yaml";
import type { YAMLError } from "yaml";
import { format } from "prettier";
import { parseAllDocuments, visit } from "yaml";

export interface YamlPosition {
	column: number
	line: number
}

export interface YamlFormatError extends YamlPosition {
	message: string
}

export interface YamlFormatResult {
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

// 取映射键的字符串形式
function getPairKey(pair: Pair): string {
	const key = pair.key as { value?: unknown } | null;
	if (key && typeof key === "object" && "value" in key) {
		return String(key.value);
	}
	return "";
}

// 字段按字母升序比较
function comparePairs(a: Pair, b: Pair): number {
	const left = getPairKey(a);
	const right = getPairKey(b);
	return left < right ? -1 : left > right ? 1 : 0;
}

// 递归收集文档中所有的映射节点
function collectMaps(doc: Document): YAMLMap[] {
	const maps: YAMLMap[] = [];
	visit(doc, {
		Map: (key, node) => {
			maps.push(node);
		}
	});
	return maps;
}

// 按字母升序排序所有映射的字段
function sortDocument(doc: Document): void {
	for (const map of collectMaps(doc)) {
		map.items.sort(comparePairs);
	}
}

// 把错误信息转换成行列号
function toPosition(error: YAMLError): YamlFormatError {
	const pos = error.linePos?.[0];
	return {
		column: pos?.col ?? 1,
		line: pos?.line ?? 1,
		message: error.message
	};
}

// 规范化 YAML：字段字母升序 + 两个空格缩进 + Prettier 格式化
export async function formatYaml(text: string): Promise<YamlFormatResult> {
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
		sortDocument(doc);
	}
	const middle = docs.map(doc => doc.toString(YAML_OPTIONS)).join("---\n");
	const formatted = await format(middle, PRETTIER_OPTIONS);
	// Prettier 总是补一个末尾换行，这里保留原文件末尾是否有换行，避免和编辑器的 insert_final_newline 设置打架
	const content = text.endsWith("\n") ? formatted : formatted.replace(/\n$/, "");
	return { content, errors, warnings };
}