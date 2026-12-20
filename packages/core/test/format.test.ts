import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { isFormatTarget } from "../src/base";
import { runCodelintText, runLinters } from "../src/libs";
import { formatText } from "../src/utils";

const CONFIG = [
	"export default {",
	"\teslint: { enable: true, ignores: [] },",
	"\thtmllint: { enable: true, ignores: [] },",
	"\tjsonlint: { enable: true, ignores: [] },",
	"\tmarkdownlint: { enable: true, ignores: [] },",
	"\tprettier: { enable: true, ignores: [] },",
	"\tstylelint: { enable: true, ignores: [] },",
	"\tyamllint: { enable: true, ignores: [] }",
	"};"
].join("\n");

function createFixture(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), "codelint-format-"));
	for (const [name, content] of Object.entries(files)) {
		writeFileSync(join(dir, name), content, "utf8");
	}
	return dir;
}

describe("formatText", () => {
	it("移除行尾空格与末尾空行", () => {
		expect(formatText("a  \n  \nb\t\r\n")).toBe("a\n\nb");
	});
	it("保留行内空格与缩进", () => {
		expect(formatText("\tconst a = 1;  \n\tconst b = 2;")).toBe("\tconst a = 1;\n\tconst b = 2;");
	});
});

describe("isFormatTarget", () => {
	it("只接管无人认领的纯文本", () => {
		expect(isFormatTarget("/a/notes.txt")).toBe(true);
		expect(isFormatTarget("/a/run.log")).toBe(true);
		expect(isFormatTarget("/a/a.ts")).toBe(false);
		expect(isFormatTarget("/a/a.md")).toBe(false);
		expect(isFormatTarget("/a/a.svg")).toBe(false);
	});
});

describe("runLinters format 阶段", () => {
	it("主流程清理纯文本文件", async() => {
		const dir = createFixture({
			"codelint.config.ts": CONFIG,
			"notes.txt": "hello   \n\nworld\t \n\n"
		});
		const reports = await runLinters({ cwd: dir });
		const format = reports.find(report => report.name === "format");
		expect(format?.result.fixedCount).toBe(1);
		expect(readFileSync(join(dir, "notes.txt"), "utf8")).toBe("hello\n\nworld");
	});
	it("主流程不处理任何锁文件", async() => {
		const dir = createFixture({
			"Cargo.lock": "[[package]]  \n\n",
			"Gemfile.lock": "GEM  \n\n",
			"codelint.config.ts": CONFIG,
			"go.sum": "abc  \n\n",
			"gradle.lockfile": "a:b:1.0  \n\n",
			"package-lock.json": "{}  \n\n",
			"pnpm-lock.yaml": "lockfileVersion: 9  \n\n"
		});
		const reports = await runLinters({ cwd: dir });
		const format = reports.find(report => report.name === "format");
		expect(format?.result.fixedCount).toBe(0);
		expect(readFileSync(join(dir, "Cargo.lock"), "utf8")).toBe("[[package]]  \n\n");
		expect(readFileSync(join(dir, "Gemfile.lock"), "utf8")).toBe("GEM  \n\n");
		expect(readFileSync(join(dir, "go.sum"), "utf8")).toBe("abc  \n\n");
		expect(readFileSync(join(dir, "gradle.lockfile"), "utf8")).toBe("a:b:1.0  \n\n");
		expect(readFileSync(join(dir, "package-lock.json"), "utf8")).toBe("{}  \n\n");
		expect(readFileSync(join(dir, "pnpm-lock.yaml"), "utf8")).toBe("lockfileVersion: 9  \n\n");
	});
	it("指定单个校验器时不跑 format 阶段", async() => {
		const dir = createFixture({
			"codelint.config.ts": CONFIG,
			"notes.txt": "hello   \n"
		});
		const reports = await runLinters({ cwd: dir, linters: ["eslint"] });
		expect(reports.some(report => report.name === "format")).toBe(false);
		expect(readFileSync(join(dir, "notes.txt"), "utf8")).toBe("hello   \n");
	});
	it("主流程兜底清理所有文件的行尾空格与末尾空行", async() => {
		const dir = createFixture({
			"a.html": "<pre>keep   \n</pre>\n",
			"a.md": "line1  \nline2\n",
			"a.ts": "const text = `a   \n b`;\n",
			"a.yaml": "script: |\n  echo hi   \n",
			"codelint.config.ts": CONFIG
		});
		await runLinters({ cwd: dir });
		for (const name of ["a.html", "a.ts", "a.yaml"]) {
			const content = readFileSync(join(dir, name), "utf8");
			expect(content).not.toMatch(/[ \t]+$/m);
			expect(content).not.toMatch(/[\r\n]$/);
		}
		expect(readFileSync(join(dir, "a.md"), "utf8")).toBe("line1  \nline2");
	});
});

describe("runCodelintText format 阶段", () => {
	it("修复模式清理纯文本", async() => {
		const dir = createFixture({});
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "notes.txt"),
			fix: true,
			text: "hello   \n\n"
		});
		expect(result.fixed).toBe(true);
		expect(result.content).toBe("hello");
	});
	it("校验模式只提示需要修复", async() => {
		const dir = createFixture({});
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "notes.txt"),
			fix: false,
			text: "hello   \n"
		});
		expect(result.fixed).toBe(false);
		expect(result.needsFix).toBe(true);
		expect(result.content).toBe("hello   \n");
	});
	it("无变化时不提示", async() => {
		const dir = createFixture({});
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "notes.txt"),
			fix: true,
			text: "hello"
		});
		expect(result.fixed).toBe(false);
		expect(result.needsFix).toBe(false);
	});
	it("Markdown 保留段落间的硬换行并清理末尾空白", async() => {
		const dir = createFixture({});
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.md"),
			fix: true,
			text: "# 标题  \n\n正文  \n续行  \n\n"
		});
		expect(result.content).toBe("# 标题  \n\n正文  \n续行");
	});
	it("Markdown 仅剩空白行的末尾会被清理干净", async() => {
		const dir = createFixture({});
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.md"),
			fix: true,
			text: "# 标题\n\n正文\n   \n\n"
		});
		expect(result.content).toBe("# 标题\n\n正文");
	});
	it("未知后缀文件也会兜底清理", async() => {
		const dir = createFixture({});
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.foo"),
			fix: true,
			text: "hello  \n\n"
		});
		expect(result.content).toBe("hello");
	});
	it("无后缀文件也会兜底清理", async() => {
		const dir = createFixture({});
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "README"),
			fix: true,
			text: "hello  \n\n"
		});
		expect(result.content).toBe("hello");
	});
	it("锁文件在文本路径下也不会被处理", async() => {
		const dir = createFixture({});
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "pnpm-lock.yaml"),
			fix: true,
			text: "lockfileVersion: 9  \n\n"
		});
		expect(result.fixed).toBe(false);
		expect(result.needsFix).toBe(false);
		expect(result.content).toBe("lockfileVersion: 9  \n\n");
		expect(result.problems).toEqual([]);
	});
	it("校验模式下仅存在格式问题时也会提示需要修复", async() => {
		const dir = createFixture({});
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.md"),
			fix: false,
			text: "# 标题\n\n正文\n\n"
		});
		expect(result.needsFix).toBe(true);
	});
});