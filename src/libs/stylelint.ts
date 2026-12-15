import type { LintContext, LintProblem, LintResult } from "../core/types";
import Stylelint from "stylelint";
import stylelintConfig from "../configs/stylelint";

// Stylelint 校验，规则集强制内置，依赖路径在配置中已解析为包内绝对路径
export async function lintStylelint(context: LintContext): Promise<LintResult> {
	const result = await Stylelint.lint({
		config: stylelintConfig,
		cwd: context.cwd,
		files: context.files,
		fix: context.fix
	});
	const problems: LintProblem[] = [];
	let fixedCount = 0;
	for (const item of result.results) {
		if (item.autofixed) {
			fixedCount++;
		}
		for (const warning of item.warnings) {
			problems.push({
				column: warning.column ?? 1,
				filePath: item.source ?? "",
				fixable: Boolean(warning.fix),
				line: warning.line ?? 1,
				message: warning.text,
				rule: warning.rule,
				severity: warning.severity === "error" ? "error" : "warning"
			});
		}
		for (const parseError of item.parseErrors) {
			problems.push({
				column: parseError.column ?? 1,
				filePath: item.source ?? "",
				line: parseError.line ?? 1,
				message: parseError.text,
				rule: "parse-error",
				severity: "error"
			});
		}
		for (const invalid of item.invalidOptionWarnings) {
			problems.push({
				column: 1,
				filePath: item.source ?? "",
				line: 1,
				message: invalid.text,
				rule: "invalid-option",
				severity: "error"
			});
		}
	}
	const errorCount = problems.filter(problem => problem.severity === "error").length;
	return {
		errorCount,
		fixed: fixedCount > 0,
		fixedCount,
		problems,
		warningCount: problems.length - errorCount
	};
}