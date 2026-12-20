import { describe, expect, it, vi } from "vitest";

import type { LinterResult, LintProblem } from "../src/base";
import { formatProblems, reportLinter, reportSummary } from "../src/base";

function createProblem(overrides: Partial<LintProblem> = {}): LintProblem {
	return {
		column: 1,
		filePath: "/a/b.ts",
		line: 1,
		message: "问题描述",
		rule: "no-var",
		severity: "error",
		...overrides
	};
}

function createResult(overrides: Partial<LinterResult> = {}): LinterResult {
	return {
		errorCount: 0,
		fixedCount: 0,
		problems: [],
		warningCount: 0,
		...overrides
	};
}

describe("formatProblems", () => {
	it("按文件分组并列出位置与规则", () => {
		const output = formatProblems([
			createProblem(),
			createProblem({ column: 2, line: 3, message: "第二个问题", rule: "eqeqeq", severity: "warning" }),
			createProblem({ filePath: "/a/c.ts", message: "另一个文件" })
		], "/a");
		expect(output).toContain("b.ts");
		expect(output).toContain("c.ts");
		expect(output).toContain("no-var");
		expect(output).toContain("eqeqeq");
		expect(output).toContain("问题描述");
	});
	it("没有问题时返回空字符串", () => {
		expect(formatProblems([], "/a")).toBe("");
	});
	it("位置列按最长的一行对齐", () => {
		const output = formatProblems([
			createProblem({ column: 1, line: 1 }),
			createProblem({ column: 20, line: 100 })
		], "/a");
		const lines = output.split("\n");
		expect(lines[1]).toContain("1:1");
		expect(lines[2]).toContain("100:20");
	});
});

describe("reportLinter", () => {
	it("没有问题时输出通过", () => {
		const spy = vi.spyOn(console, "log").mockImplementation(() => undefined);
		reportLinter("eslint", createResult(), "/a");
		expect(spy.mock.calls[0][0]).toContain("Eslint");
		expect(spy.mock.calls[0][0]).toContain("通过");
		spy.mockRestore();
	});
	it("未知校验器名回落到原名", () => {
		const spy = vi.spyOn(console, "log").mockImplementation(() => undefined);
		reportLinter("unknown", createResult(), "/a");
		expect(spy.mock.calls[0][0]).toContain("unknown");
		spy.mockRestore();
	});
	it("有问题时输出明细与数量", () => {
		const spy = vi.spyOn(console, "log").mockImplementation(() => undefined);
		reportLinter("stylelint", createResult({
			errorCount: 1,
			problems: [createProblem({ rule: "color-no-invalid-hex" })]
		}), "/a");
		const output = spy.mock.calls.map(call => String(call[0])).join("\n");
		expect(output).toContain("color-no-invalid-hex");
		expect(output).toContain("发现 1 个问题");
		spy.mockRestore();
	});
});

describe("reportSummary", () => {
	it("全部通过时输出校验通过", () => {
		const spy = vi.spyOn(console, "log").mockImplementation(() => undefined);
		reportSummary([{ name: "eslint", result: createResult() }], 0);
		expect(spy.mock.calls[0][0]).toContain("校验通过");
		spy.mockRestore();
	});
	it("统计修复数量与问题数量", () => {
		const spy = vi.spyOn(console, "log").mockImplementation(() => undefined);
		reportSummary([{
			name: "eslint",
			result: createResult({
				errorCount: 1,
				problems: [
					createProblem(),
					createProblem({ message: "警告", rule: "eqeqeq", severity: "warning" })
				],
				warningCount: 1
			})
		}], 3);
		const output = spy.mock.calls.map(call => String(call[0])).join("\n");
		expect(output).toContain("已自动修复 3 处");
		expect(output).toContain("1 个错误");
		expect(output).toContain("1 个警告");
		spy.mockRestore();
	});
});