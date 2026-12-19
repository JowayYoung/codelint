import { describe, expect, it } from "vitest";

import { toDiagnostic } from "../src/diagnostic";

describe("toDiagnostic", () => {
	it("把行列从 1 起转成 0 起", () => {
		const diagnostic = toDiagnostic({
			column: 3,
			filePath: "/a/b.ts",
			line: 5,
			message: "问题描述",
			rule: "no-var",
			severity: "error"
		});
		expect(diagnostic.range.start.line).toBe(4);
		expect(diagnostic.range.start.character).toBe(2);
		expect(diagnostic.message).toBe("问题描述");
		expect(diagnostic.code).toBe("no-var");
	});
	it("error 与 warning 用不同级别", () => {
		const error = toDiagnostic({
			column: 1,
			filePath: "/a/b.ts",
			line: 1,
			message: "错误",
			rule: "no-var",
			severity: "error"
		});
		const warning = toDiagnostic({
			column: 1,
			filePath: "/a/b.ts",
			line: 1,
			message: "警告",
			rule: "eqeqeq",
			severity: "warning"
		});
		expect(error.severity).toBe(0);
		expect(warning.severity).toBe(1);
	});
	it("没有校验器名时来源用 codelint", () => {
		const diagnostic = toDiagnostic({
			column: 1,
			filePath: "/a/b.ts",
			line: 1,
			message: "问题",
			rule: "no-var",
			severity: "error"
		});
		expect(diagnostic.source).toBe("codelint");
	});
	it("有校验器名时来源用校验器名", () => {
		const diagnostic = toDiagnostic({
			column: 1,
			filePath: "/a/b.ts",
			line: 1,
			linter: "eslint",
			message: "问题",
			rule: "no-var",
			severity: "error"
		});
		expect(diagnostic.source).toBe("eslint");
	});
	it("没有结束位置时按起始位置收尾", () => {
		const diagnostic = toDiagnostic({
			column: 1,
			filePath: "/a/b.ts",
			line: 2,
			message: "问题",
			rule: "no-var",
			severity: "error"
		});
		expect(diagnostic.range.end.line).toBe(1);
		expect(diagnostic.range.end.character).toBe(1);
	});
});