import { readFileSync, writeFileSync } from "node:fs";

function normalizeText(content: string): string {
	const text = content.charCodeAt(0) === 0xfeff ? content.slice(1) : content;
	return text.replace(/\r\n/g, "\n");
}

function readTextFile(filePath: string): string {
	return normalizeText(readFileSync(filePath, "utf8"));
}

function readTextFileSafe(filePath: string): string | null {
	const buffer = readFileSync(filePath);
	if (buffer.includes(0)) {
		return null;
	}
	try {
		return normalizeText(new TextDecoder("utf-8", { fatal: true }).decode(buffer));
	} catch {
		return null;
	}
}

function writeTextFile(filePath: string, content: string): void {
	writeFileSync(filePath, content.replace(/\r\n/g, "\n"), "utf8");
}

export { readTextFile, readTextFileSafe, writeTextFile };