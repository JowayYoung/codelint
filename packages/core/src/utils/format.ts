import { stripTrailingNewlines } from "./text";
import { trimTrailingSpaces } from "./trailing";

function formatText(text: string): string {
	const trimmed = trimTrailingSpaces(text, { includeEmptyLines: true, pattern: "[ \\t]+" }).content;
	return stripTrailingNewlines(trimmed);
}

export { formatText };