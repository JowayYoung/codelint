import { isLinterFile } from "../base";
import { stripTrailingNewlines } from "./text";
import { trimTrailingSpaces } from "./trailing";

function formatText(text: string): string {
	const trimmed = trimTrailingSpaces(text, { includeEmptyLines: true, pattern: "[ \\t]+" }).content;
	return stripTrailingNewlines(trimmed);
}

function formatMarkdownText(text: string): string {
	const trimmed = stripTrailingNewlines(text).replace(/[ \t]+$/, "");
	return stripTrailingNewlines(trimmed);
}

function formatFileText(filePath: string, text: string): string {
	if (isLinterFile("markdownlint", filePath)) {
		return formatMarkdownText(text);
	}
	return formatText(text);
}

export { formatFileText, formatText };