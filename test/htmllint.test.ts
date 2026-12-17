import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { lintHtml } from "../src/libs";
import { formatHtml } from "../src/utils";

function createFixture(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), "easy-codelint-"));
	for (const [name, content] of Object.entries(files)) {
		writeFileSync(join(dir, name), content, "utf8");
	}
	return dir;
}

describe("formatHtml", () => {
	it("按层级缩进并清理空行", () => {
		const source = [
			"<!DOCTYPE html>",
			"<html lang=\"zh-CN\">",
			"<head><title>x</title></head>",
			"<body>",
			"",
			"<div class=\"a\" id=\"b\"><span>hi</span><img src=\"x.png\" alt=\"x\"></div>",
			"<script>",
			"const cfg = { a: 1, b: 2 };",
			"</script>",
			"</body>",
			"</html>"
		].join("\n");
		const result = formatHtml(source);
		expect(result.errors).toEqual([]);
		expect(result.content).toBe([
			"<!DOCTYPE html>",
			"<html lang=\"zh-CN\">",
			"\t<head>",
			"\t\t<title>x</title>",
			"\t</head>",
			"\t<body>",
			"\t\t<div class=\"a\" id=\"b\">",
			"\t\t\t<span>hi</span><img src=\"x.png\" alt=\"x\">",
			"\t\t</div>",
			"\t\t<script>",
			"\t\t\tconst cfg = { a: 1, b: 2 };",
			"\t\t</script>",
			"\t</body>",
			"</html>"
		].join("\n"));
	});
	it("格式化结果幂等", () => {
		const source = "<div>\n<section><p>a</p><p>b</p></section>\n<pre>\n  keep\n    me\n</pre>\n</div>\n";
		const first = formatHtml(source);
		const second = formatHtml(first.content);
		expect(second.content).toBe(first.content);
		expect(first.errors).toEqual([]);
	});
	it("保留 pre 内部空白", () => {
		const result = formatHtml("<div>\n<pre>\n  a\n    b\n</pre>\n</div>");
		expect(result.content).toBe("<div>\n\t<pre>\n  a\n    b\n</pre>\n</div>");
	});
	it("可选结束标签会自动补全且不报错", () => {
		const result = formatHtml("<ul>\n<li>a\n<li>b\n</ul>");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("<ul>\n\t<li>a</li>\n\t<li>b</li>\n</ul>");
	});
	it("未闭合标签会报错并定位", () => {
		const result = formatHtml("<div>\n<span>hi\n</div>\n");
		expect(result.errors).toEqual([{
			column: 1,
			line: 2,
			message: "标签 <span> 未闭合",
			name: "span",
			rule: "unclosed-tag"
		}]);
	});
	it("移除末尾换行", () => {
		expect(formatHtml("<div></div>\n").content).toBe("<div></div>");
	});
	it("自闭合标签不会报未闭合", () => {
		const result = formatHtml("<svg>\n<path d=\"M0 0\" />\n</svg>");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("<svg>\n\t<path d=\"M0 0\" />\n</svg>");
	});
	it("块级标签隐式闭合段落", () => {
		for (const tag of ["dd", "dialog", "dt", "li", "summary"]) {
			const result = formatHtml(`<p>a<${tag}>b</${tag}>`);
			expect(result.errors).toEqual([]);
			expect(result.content).toBe(`<p>a</p>\n<${tag}>b</${tag}>`);
		}
	});
	it("文档结构标签的结束标签可省略", () => {
		const result = formatHtml("<html><head><title>x</title><body><div>a</div>");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe([
			"<html>",
			"\t<head>",
			"\t\t<title>x</title>",
			"\t</head>",
			"\t<body>",
			"\t\t<div>a</div>",
			"\t</body>",
			"</html>"
		].join("\n"));
	});
	it("表格标签隐式闭合前序标签", () => {
		const result = formatHtml("<table><caption>x<colgroup><col><tbody><tr><td>a<td>b</table>");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe([
			"<table>",
			"\t<caption>x</caption>",
			"\t<colgroup>",
			"\t\t<col>",
			"\t</colgroup>",
			"\t<tbody>",
			"\t\t<tr>",
			"\t\t\t<td>a</td>",
			"\t\t\t<td>b</td>",
			"\t\t</tr>",
			"\t</tbody>",
			"</table>"
		].join("\n"));
	});
});

describe("lintHtml", () => {
	it("自动修复并回写 html 文件", () => {
		const dir = createFixture({
			"a.html": "<div>\n<span>hi</span>\n</div>\n"
		});
		const file = join(dir, "a.html");
		const result = lintHtml({
			cwd: dir,
			files: [file]
		});
		expect(result.fixedCount).toBe(1);
		expect(result.problems).toEqual([]);
		expect(readFileSync(file, "utf8")).toBe("<div>\n\t<span>hi</span>\n</div>");
	});
	it("未闭合标签报错且不修改文件", () => {
		const source = "<div>\n<span>hi\n</div>\n";
		const dir = createFixture({
			"a.html": source
		});
		const file = join(dir, "a.html");
		const result = lintHtml({
			cwd: dir,
			files: [file]
		});
		expect(result.fixedCount).toBe(0);
		expect(result.errorCount).toBe(1);
		expect(result.problems[0].rule).toBe("unclosed-tag");
		expect(readFileSync(file, "utf8")).toBe(source);
	});
	it("内联元素保持同一行不引入额外空白", () => {
		expect(formatHtml("<p>Hello <b>world</b>!</p>").content).toBe("<p>\n\tHello <b>world</b>!\n</p>");
		expect(formatHtml("<div><span>a</span><span>b</span></div>").content).toBe("<div>\n\t<span>a</span><span>b</span>\n</div>");
	});
	it("多行文本会归一化空白并正确缩进", () => {
		const result = formatHtml("<div>Hello\nworld<span>x</span></div>");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("<div>\n\tHello world<span>x</span>\n</div>");
	});
	it("非法结束标签会报错且不修改文件", () => {
		const result = formatHtml("<div><img></img></div>");
		expect(result.errors.map(error => error.rule)).toEqual(["unexpected-close-tag"]);
	});
});