import { prettierConfig } from "@yangzw/codelint-config";
import { format, getFileInfo } from "prettier";

import type { LinterContext, LinterResult, LintProblem, TextLintOptions, TextLintResult } from "../base";
import { readTextFileSafe, stripTrailingNewlines, writeTextFile } from "../utils";

interface PrettierSyntaxError extends Error {
	loc?: {
		start?: {
			column?: number
			line?: number
		}
	}
}

function toProblem(error: PrettierSyntaxError, filePath: string): LintProblem {
	const start = error.loc?.start;
	return {
		column: start?.column ?? 1,
		filePath,
		line: start?.line ?? 1,
		message: error.message.split("\n")[0],
		rule: "syntax",
		severity: "error"
	};
}

async function runPrettierText(options: TextLintOptions): Promise<TextLintResult> {
	const fileInfo = await getFileInfo(options.filePath, { ignorePath: [], resolveConfig: false });
	if (!fileInfo.inferredParser) {
		const content = stripTrailingNewlines(options.text);
		const fixed = content !== options.text && (options.fix ?? true);
		return {
			content: fixed ? content : options.text,
			fixed,
			needsFix: content !== options.text,
			problems: []
		};
	}
	try {
		const formatted = await format(options.text, {
			...prettierConfig,
			filepath: options.filePath
		});
		const content = stripTrailingNewlines(formatted);
		const fixed = content !== options.text && (options.fix ?? true);
		return {
			content: fixed ? content : options.text,
			fixed,
			needsFix: content !== options.text,
			problems: []
		};
	} catch(error) {
		return {
			content: options.text,
			fixed: false,
			needsFix: false,
			problems: [toProblem(error as PrettierSyntaxError, options.filePath)]
		};
	}
}

async function runPrettier(context: LinterContext): Promise<LinterResult> {
	const entries = await Promise.all(context.files.map(async file => {
		const text = readTextFileSafe(file);
		if (text === null) {
			return null;
		}
		return { file, result: await runPrettierText({ cwd: context.cwd, filePath: file, text }) };
	}));
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	for (const entry of entries) {
		if (!entry) {
			continue;
		}
		problems.push(...entry.result.problems);
		if (entry.result.fixed) {
			writeTextFile(entry.file, entry.result.content);
			fixedCount++;
		}
	}
	const errorCount = problems.filter(problem => problem.severity === "error").length;
	return {
		errorCount,
		fixedCount,
		problems,
		warningCount: problems.length - errorCount
	};
}

export { runPrettier, runPrettierText };