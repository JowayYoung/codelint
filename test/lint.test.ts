import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { lintJsonlint, lintYamllint } from "../src/libs";

function createFixture(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), "easy-codelint-"));
	for (const [name, content] of Object.entries(files)) {
		writeFileSync(join(dir, name), content, "utf8");
	}
	return dir;
}

describe("lintJsonlint", () => {
	it("自动修复会重排字段并改用 tab 缩进", () => {
		const dir = createFixture({
			"a.json": "{\"name\":\"demo\",\"version\":\"1.0.0\"}\n"
		});
		const file = join(dir, "a.json");
		const result = lintJsonlint({
			cwd: dir,
			files: [file]
		});
		expect(result.fixedCount).toBe(1);
		expect(result.problems).toEqual([]);
		expect(readFileSync(file, "utf8")).toBe("{\n\t\"name\": \"demo\",\n\t\"version\": \"1.0.0\"\n}");
	});
	it("含注释的文件只做格式化不重排字段", () => {
		const source = "{\n  // 注释\n  \"name\": \"demo\",\n  \"version\": \"1.0.0\"\n}\n";
		const dir = createFixture({
			"a.json": source
		});
		const file = join(dir, "a.json");
		const result = lintJsonlint({
			cwd: dir,
			files: [file]
		});
		expect(result.problems).toEqual([]);
		expect(result.fixedCount).toBe(1);
		expect(readFileSync(file, "utf8")).toBe("{\n\t// 注释\n\t\"name\": \"demo\",\n\t\"version\": \"1.0.0\"\n}");
	});
	it("语法错误会被报出且不会被修改", () => {
		const source = "{\"a\":}\n";
		const dir = createFixture({
			"a.json": source
		});
		const file = join(dir, "a.json");
		const result = lintJsonlint({
			cwd: dir,
			files: [file]
		});
		expect(result.errorCount).toBeGreaterThan(0);
		expect(result.problems[0].rule).toBe("syntax");
		expect(readFileSync(file, "utf8")).toBe(source);
	});
	it("尾随逗号与空行会被自动修复", () => {
		const dir = createFixture({
			"a.json": "{\n\t// 注释\n\t\"a\": 1,\n\n}\n\n"
		});
		const file = join(dir, "a.json");
		const result = lintJsonlint({
			cwd: dir,
			files: [file]
		});
		expect(result.fixedCount).toBe(1);
		expect(result.problems).toEqual([]);
		expect(readFileSync(file, "utf8")).toBe("{\n\t// 注释\n\t\"a\": 1\n}");
	});
	it("package.json 会格式化但不重排字段", () => {
		const dir = createFixture({
			"package.json": "{\"version\":\"1.0.0\",\"name\":\"demo\"}\n"
		});
		const file = join(dir, "package.json");
		const result = lintJsonlint({
			cwd: dir,
			files: [file]
		});
		expect(result.fixedCount).toBe(1);
		expect(result.problems).toEqual([]);
		expect(readFileSync(file, "utf8")).toBe("{\n\t\"version\": \"1.0.0\",\n\t\"name\": \"demo\"\n}");
	});
});

describe("lintYamllint", () => {
	it("自动修复会重排字段并改用两个空格缩进", async() => {
		const dir = createFixture({
			"a.yaml": "version: 1.0.0\nscripts:\n    build: echo hi\n"
		});
		const file = join(dir, "a.yaml");
		const result = await lintYamllint({
			cwd: dir,
			files: [file]
		});
		expect(result.fixedCount).toBe(1);
		expect(result.problems).toEqual([]);
		expect(readFileSync(file, "utf8")).toBe("scripts:\n  build: echo hi\nversion: 1.0.0");
	});
	it("语法错误会被报出且不会被修改", async() => {
		const source = "name: demo\n  bad: [\n";
		const dir = createFixture({
			"a.yaml": source
		});
		const file = join(dir, "a.yaml");
		const result = await lintYamllint({
			cwd: dir,
			files: [file]
		});
		expect(result.errorCount).toBeGreaterThan(0);
		expect(result.problems[0].rule).toBe("syntax");
		expect(readFileSync(file, "utf8")).toBe(source);
	});
});