import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runHtmlText, runJsonlintText, runMarkdownlintText, runStylelintText, runYamllintText } from "../src/libs";

function createFixture(): string {
	return mkdtempSync(join(tmpdir(), "codelint-text-"));
}

describe("runStylelintText", () => {
	it("修复模式会返回修好的内容", async() => {
		const dir = createFixture();
		const result = await runStylelintText({
			cwd: dir,
			filePath: join(dir, "a.css"),
			text: ".a {\n  color: #FFFFFF;\n}\n"
		});
		expect(result.content).toBe(".a {\n\tcolor: #fff;\n}");
		expect(result.fixed).toBe(true);
	});
	it("只校验模式会保留原文", async() => {
		const dir = createFixture();
		const text = ".a {\n  color: #FFFFFF;\n}\n";
		const result = await runStylelintText({
			cwd: dir,
			filePath: join(dir, "a.css"),
			fix: false,
			text
		});
		expect(result.content).toBe(text);
		expect(result.fixed).toBe(false);
		expect(result.needsFix).toBe(true);
	});
	it("语法错误会被报出且不修改内容", async() => {
		const dir = createFixture();
		const text = ".a {\n\tcolor: red;\n";
		const result = await runStylelintText({
			cwd: dir,
			filePath: join(dir, "a.css"),
			text
		});
		expect(result.problems.length).toBeGreaterThan(0);
		expect(result.content).toBe(text);
	});
});

describe("runMarkdownlintText", () => {
	it("修复模式会去掉行尾空格", async() => {
		const dir = createFixture();
		const result = await runMarkdownlintText({
			cwd: dir,
			filePath: join(dir, "a.md"),
			text: "# 标题\n\n正文   \n"
		});
		expect(result.content).toBe("# 标题\n\n正文");
		expect(result.fixed).toBe(true);
	});
	it("只校验模式会保留原文", async() => {
		const dir = createFixture();
		const text = "# 标题\n\n正文   \n";
		const result = await runMarkdownlintText({
			cwd: dir,
			filePath: join(dir, "a.md"),
			fix: false,
			text
		});
		expect(result.content).toBe(text);
		expect(result.fixed).toBe(false);
		expect(result.needsFix).toBe(true);
	});
	it("无法修复的问题会被报出", async() => {
		const dir = createFixture();
		const result = await runMarkdownlintText({
			cwd: dir,
			filePath: join(dir, "a.md"),
			text: "# 标题\n\n```\n代码\n```"
		});
		expect(result.problems.some(problem => problem.rule === "MD040")).toBe(true);
	});
	it("修复后仍会保留未解决的问题", async() => {
		const dir = createFixture();
		const result = await runMarkdownlintText({
			cwd: dir,
			filePath: join(dir, "a.md"),
			text: "# 标题\n\n```\n代码\n```   \n"
		});
		expect(result.content).toBe("# 标题\n\n```\n代码\n```");
		expect(result.problems.some(problem => problem.rule === "MD040")).toBe(true);
	});
});

describe("runJsonlintText", () => {
	it("修复模式会重排字段并改用 tab 缩进", () => {
		const dir = createFixture();
		const result = runJsonlintText({
			cwd: dir,
			filePath: join(dir, "a.json"),
			text: "{\"b\":1,\"a\":2}"
		});
		expect(result.content).toBe("{\n\t\"a\": 2,\n\t\"b\": 1\n}");
	});
	it("只校验模式会保留原文", () => {
		const dir = createFixture();
		const text = "{\"b\":1,\"a\":2}";
		const result = runJsonlintText({
			cwd: dir,
			filePath: join(dir, "a.json"),
			fix: false,
			text
		});
		expect(result.content).toBe(text);
		expect(result.fixed).toBe(false);
		expect(result.needsFix).toBe(true);
	});
	it("语法错误会被报出且不修改内容", () => {
		const dir = createFixture();
		const text = "{\"a\": }";
		const result = runJsonlintText({
			cwd: dir,
			filePath: join(dir, "a.json"),
			text
		});
		expect(result.problems.length).toBeGreaterThan(0);
		expect(result.content).toBe(text);
	});
	it("package.json 会保留字段顺序", () => {
		const dir = createFixture();
		const result = runJsonlintText({
			cwd: dir,
			filePath: join(dir, "package.json"),
			text: "{\"b\":1,\"a\":2}"
		});
		expect(result.content).toBe("{\n\t\"b\": 1,\n\t\"a\": 2\n}");
	});
});

describe("runYamllintText", () => {
	it("修复模式会重排字段并改用两个空格缩进", async() => {
		const dir = createFixture();
		const result = await runYamllintText({
			cwd: dir,
			filePath: join(dir, "a.yaml"),
			text: "b: 1\na: 2\n"
		});
		expect(result.content).toBe("a: 2\nb: 1");
		expect(result.fixed).toBe(true);
	});
	it("只校验模式会保留原文", async() => {
		const dir = createFixture();
		const text = "b: 1\na: 2\n";
		const result = await runYamllintText({
			cwd: dir,
			filePath: join(dir, "a.yaml"),
			fix: false,
			text
		});
		expect(result.content).toBe(text);
		expect(result.fixed).toBe(false);
	});
	it("只校验模式会标记出需要修复", async() => {
		const dir = createFixture();
		const result = await runYamllintText({
			cwd: dir,
			filePath: join(dir, "a.yaml"),
			fix: false,
			text: "b: 1\na: 2\n"
		});
		expect(result.needsFix).toBe(true);
	});
	it("只校验模式在内容已规范时不会标记需要修复", async() => {
		const dir = createFixture();
		const result = await runYamllintText({
			cwd: dir,
			filePath: join(dir, "a.yaml"),
			fix: false,
			text: "a: 2\nb: 1"
		});
		expect(result.needsFix).toBe(false);
	});
	it("语法错误会被报出且不修改内容", async() => {
		const dir = createFixture();
		const text = "a: [1,\n";
		const result = await runYamllintText({
			cwd: dir,
			filePath: join(dir, "a.yaml"),
			text
		});
		expect(result.problems.length).toBeGreaterThan(0);
		expect(result.content).toBe(text);
	});
});

describe("runHtmlText", () => {
	it("修复模式会按层级缩进", () => {
		const dir = createFixture();
		const result = runHtmlText({
			cwd: dir,
			filePath: join(dir, "a.html"),
			text: "<div>\n<span>x</span>\n</div>\n"
		});
		expect(result.content).toBe("<div>\n\t<span>x</span>\n</div>");
	});
	it("只校验模式会保留原文", () => {
		const dir = createFixture();
		const text = "<div>\n<span>x</span>\n</div>\n";
		const result = runHtmlText({
			cwd: dir,
			filePath: join(dir, "a.html"),
			fix: false,
			text
		});
		expect(result.content).toBe(text);
		expect(result.fixed).toBe(false);
		expect(result.needsFix).toBe(true);
	});
	it("未闭合标签会报错且不修改内容", () => {
		const dir = createFixture();
		const text = "<div>\n<span>x</span>\n";
		const result = runHtmlText({
			cwd: dir,
			filePath: join(dir, "a.html"),
			text
		});
		expect(result.problems.length).toBeGreaterThan(0);
		expect(result.content).toBe(text);
	});
});