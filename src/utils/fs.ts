import { readFileSync, writeFileSync } from "node:fs";

export function readTextFile(filePath: string): string {
	const content = readFileSync(filePath, "utf8");
	const text = content.charCodeAt(0) === 0xfeff ? content.slice(1) : content;
	return text.replace(/\r\n/g, "\n");
}

export function writeTextFile(filePath: string, content: string): void {
	writeFileSync(filePath, content.replace(/\r\n/g, "\n"), "utf8");
}