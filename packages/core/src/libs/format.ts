import type { LintContext, LintResult } from "../base";
import { formatText, readTextFileSafe, writeTextFile } from "../utils";

function lintFormat(context: LintContext): LintResult {
	let fixedCount = 0;
	for (const file of context.files) {
		const text = readTextFileSafe(file);
		if (text === null) {
			continue;
		}
		const content = formatText(text);
		if (content === text) {
			continue;
		}
		writeTextFile(file, content);
		fixedCount++;
	}
	return {
		errorCount: 0,
		fixedCount,
		problems: [],
		warningCount: 0
	};
}

export { lintFormat };