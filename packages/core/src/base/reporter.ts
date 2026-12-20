import { relative } from "node:path";
import Chalk from "chalk";

import type { LinterResult, LintProblem } from "./types";
import { LINTER_TEXT } from "../langs";

const { gray, greenBright, redBright, yellowBright } = Chalk;

interface LinterReport {
	name: string
	result: LinterResult
}

function groupByFile(problems: LintProblem[], cwd: string): Map<string, LintProblem[]> {
	const groups = new Map<string, LintProblem[]>();
	for (const problem of problems) {
		const key = relative(cwd, problem.filePath) || problem.filePath;
		const list = groups.get(key);
		if (list) {
			list.push(problem);
		} else {
			groups.set(key, [problem]);
		}
	}
	return groups;
}

function formatProblems(problems: LintProblem[], cwd: string): string {
	const groups = groupByFile(problems, cwd);
	const lines: string[] = [];
	for (const [file, items] of groups) {
		const locations = items.map(item => `${item.line}:${item.column}`);
		const width = Math.max(...locations.map(location => location.length));
		lines.push(gray(file));
		for (const [index, item] of items.entries()) {
			const severity = item.severity === "error" ? redBright("error") : yellowBright("warning");
			const location = gray(locations[index].padEnd(width));
			const rule = gray(item.rule);
			lines.push(`  ${location}  ${severity}  ${item.message}  ${rule}`);
		}
	}
	return lines.join("\n");
}

function reportLinter(name: string, result: LinterResult, cwd: string): void {
	const title = LINTER_TEXT[name as keyof typeof LINTER_TEXT] ?? name;
	if (result.problems.length === 0) {
		console.log(greenBright(`✔ ${title} 通过`));
		return;
	}
	console.log("");
	console.log(formatProblems(result.problems, cwd));
	console.log("");
	console.log(redBright(`✖ ${title} 发现 ${result.problems.length} 个问题`));
}

function reportSummary(reports: LinterReport[], fixedCount: number): void {
	const problems = reports.flatMap(report => report.result.problems);
	const errorCount = problems.filter(problem => problem.severity === "error").length;
	const warningCount = problems.length - errorCount;
	if (fixedCount > 0) {
		console.log(greenBright(`✔ 已自动修复 ${fixedCount} 处`));
	}
	if (problems.length === 0) {
		console.log(greenBright("✔ 校验通过，未发现问题"));
		return;
	}
	console.log(redBright(`✖ 发现 ${problems.length} 个问题（${errorCount} 个错误，${warningCount} 个警告）`));
}

export type { LinterReport };
export { formatProblems, reportLinter, reportSummary };