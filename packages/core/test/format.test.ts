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
	it("指定单个校验器时不跑 format 阶段", async() => {
		const dir = createFixture({
			"codelint.config.ts": CONFIG,
			"notes.txt": "hello   \n"
		});
		const reports = await runLinters({ cwd: dir, linters: ["eslint"] });
		expect(reports.some(report => report.name === "format")).toBe(false);
		expect(readFileSync(join(dir, "notes.txt"), "utf8")).toBe("hello   \n");
	});
	it("不破坏各校验器属主文件的内容", async() => {
		const dir = createFixture({
			"a.html": "<pre>keep   \n</pre>\n",
			"a.md": "line1  \nline2\n",
			"a.ts": "const text = `a   \n b`;\n",
			"a.yaml": "script: |\n  echo hi   \n",
			"codelint.config.ts": CONFIG
		});
		await runLinters({ cwd: dir });
		expect(readFileSync(join(dir, "a.html"), "utf8")).toContain("<pre>keep   ");
		expect(readFileSync(join(dir, "a.md"), "utf8")).toContain("line1  \nline2");
		expect(readFileSync(join(dir, "a.ts"), "utf8")).toContain("a   \n b");
		expect(readFileSync(join(dir, "a.yaml"), "utf8")).toContain("echo hi   ");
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
});