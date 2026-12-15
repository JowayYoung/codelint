import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lintJsonlint } from "../src/libs/jsonlint";
import { lintYamllint } from "../src/libs/yamllint";

// 在临时目录里准备测试文件
function createFixture(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), "easy-codelint-"));
	for (const [name, content] of Object.entries(files)) {
		writeFileSync(join(dir, name), content, "utf8");
	}
	return dir;
}

describe("lintJsonlint", () => {
	it("检查出字段未排序与缩进错误", () => {
		const dir = createFixture({
			"a.json": "{\"name\":\"demo\",\"version\":\"1.0.0\"}\n"
		});
		const file = join(dir, "a.json");
		const result = lintJsonlint({
			cwd: dir,
			files: [file],
			fix: false
		});
		expect(result.errorCount).toBe(1);
		expect(result.problems[0].rule).toBe("format");
		expect(result.problems[0].fixable).toBe(true);
	});

	it("修复模式会重排字段并改用 tab 缩进", () => {
		const dir = createFixture({
			"a.json": "{\"name\":\"demo\",\"version\":\"1.0.0\"}\n"
		});
		const file = join(dir, "a.json");
		const result = lintJsonlint({
			cwd: dir,
			files: [file],
			fix: true
		});
		expect(result.fixedCount).toBe(1);
		expect(result.problems).toEqual([]);
		expect(readFileSync(file, "utf8")).toBe("{\n\t\"name\": \"demo\",\n\t\"version\": \"1.0.0\"\n}\n");
	});

	it("含注释的文件只做语法校验不会被修改", () => {
		const source = "{\n\t// 注释\n\t\"name\": \"demo\"\n}\n";
		const dir = createFixture({
			"a.json": source
		});
		const file = join(dir, "a.json");
		const result = lintJsonlint({
			cwd: dir,
			files: [file],
			fix: true
		});
		expect(result.problems).toEqual([]);
		expect(result.fixedCount).toBe(0);
		expect(readFileSync(file, "utf8")).toBe(source);
	});

	it("语法错误会被报出且不会被修改", () => {
		const source = "{\"a\":1,}\n";
		const dir = createFixture({
			"a.json": source
		});
		const file = join(dir, "a.json");
		const result = lintJsonlint({
			cwd: dir,
			files: [file],
			fix: true
		});
		expect(result.errorCount).toBeGreaterThan(0);
		expect(result.problems[0].rule).toBe("syntax");
		expect(readFileSync(file, "utf8")).toBe(source);
	});
});

describe("lintYamllint", () => {
	it("检查出字段未排序与缩进错误", async() => {
		const dir = createFixture({
			"a.yaml": "version: 1.0.0\nname: demo\n"
		});
		const file = join(dir, "a.yaml");
		const result = await lintYamllint({
			cwd: dir,
			files: [file],
			fix: false
		});
		expect(result.errorCount).toBe(1);
		expect(result.problems[0].rule).toBe("format");
	});

	it("修复模式会重排字段并改用两个空格缩进", async() => {
		const dir = createFixture({
			"a.yaml": "version: 1.0.0\nscripts:\n    build: echo hi\n"
		});
		const file = join(dir, "a.yaml");
		const result = await lintYamllint({
			cwd: dir,
			files: [file],
			fix: true
		});
		expect(result.fixedCount).toBe(1);
		expect(result.problems).toEqual([]);
		expect(readFileSync(file, "utf8")).toBe("scripts:\n  build: echo hi\nversion: 1.0.0\n");
	});

	it("语法错误会被报出且不会被修改", async() => {
		const source = "name: demo\n  bad: [\n";
		const dir = createFixture({
			"a.yaml": source
		});
		const file = join(dir, "a.yaml");
		const result = await lintYamllint({
			cwd: dir,
			files: [file],
			fix: true
		});
		expect(result.errorCount).toBeGreaterThan(0);
		expect(result.problems[0].rule).toBe("syntax");
		expect(readFileSync(file, "utf8")).toBe(source);
	});
});