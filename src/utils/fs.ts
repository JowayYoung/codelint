import { readFileSync, writeFileSync } from "node:fs";

// 读取文本文件，统一去掉 BOM 并把 CRLF 归一化成 LF
export function readTextFile(filePath: string): string {
	const content = readFileSync(filePath, "utf8");
	const text = content.charCodeAt(0) === 0xfeff ? content.slice(1) : content;
	return text.replace(/\r\n/g, "\n");
}

// 写入文本文件，统一使用 LF 换行
export function writeTextFile(filePath: string, content: string): void {
	writeFileSync(filePath, content.replace(/\r\n/g, "\n"), "utf8");
}