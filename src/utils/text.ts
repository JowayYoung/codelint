function stripTrailingNewlines(text: string): string {
	return text.replace(/[\r\n]+$/, "");
}

export { stripTrailingNewlines };