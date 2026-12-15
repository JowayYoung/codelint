import { readFileSync, writeFileSync } from "node:fs";

function readTextFile(filePath: string): string {
	const content = readFileSync(filePath, "utf8");
	const text = content.charCodeAt(0) === 0xfeff ? content.slice(1) : content;
	return text.replace(/\r\n/g, "\n");
}

function writeTextFile(filePath: string, content: string): void {
	writeFileSync(filePath, content.replace(/\r\n/g, "\n"), "utf8");
}

export { readTextFile, writeTextFile };