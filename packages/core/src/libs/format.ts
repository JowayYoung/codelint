import type { LintContext, LintResult } from "../base";
import { isLockFile } from "../base";
import { formatFileText, readTextFileSafe, writeTextFile } from "../utils";

function lintFormat(context: LintContext): LintResult {
	let fixedCount = 0;
	for (const file of context.files) {
		if (isLockFile(file)) {
			continue;
		}
		const text = readTextFileSafe(file);
		if (text === null) {
			continue;
		}
		const content = formatFileText(file, text);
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