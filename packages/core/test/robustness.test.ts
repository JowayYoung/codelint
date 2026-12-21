import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runCodelintText } from "../src/libs";

function createFixture(): string {
	return mkdtempSync(join(tmpdir(), "codelint-robust-"));
}

interface Case {
	content: string
	name: string
}

const CASES: Case[] = [
	{ content: "", name: "空文件.ts" },
	{ content: "\n\n\n", name: "只有空行.ts" },
	{ content: "   \t  \n", name: "只有空白.ts" },
	{ content: "﻿const a = 1;\n", name: "带 BOM.ts" },
	{ content: "const a = 1;\r\nconst b = 2;\r\n", name: "CRLF.ts" },
	{ content: "const a = \"中文测试\";\n", name: "中文.ts" },
	{ content: `const a = "${"x".repeat(5000)}";\n`, name: "超长行.ts" },
	{ content: "const a = 1;\n", name: "空行结尾.ts" },
	{ content: "﻿\n", name: "BOM 加空行.json" },
	{ content: "{}", name: "空对象.json" },
	{ content: "[]", name: "空数组.json" },
	{ content: "{", name: "截断的 JSON.json" },
	{ content: "a: |\n  block\n  text\n", name: "块标量.yaml" },
	{ content: "a: &x 1\nb: *x\n", name: "带锚点的 YAML.yaml" },
	{ content: "<div>", name: "未闭合的 HTML.html" },
	{ content: "```\ncode\n```", name: "没有标题的 Markdown.md" },
	{ content: ".a { color: red; }", name: "单行 CSS.css" },
	{ content: "@media (min-width: 100px) { .a { color: red; } }", name: "媒体查询.css" },
	{ content: "\t\t", name: "纯制表符.txt" }
];

describe("异常输入的健壮性", () => {
	for (const item of CASES) {
		it(`不会崩溃：${item.name}`, async() => {
			const dir = createFixture();
			const result = await runCodelintText({
				cwd: dir,
				filePath: join(dir, item.name),
				text: item.content
			});
			expect(typeof result.content).toBe("string");
			expect(Array.isArray(result.problems)).toBe(true);
		});
		it(`修复结果幂等：${item.name}`, async() => {
			const dir = createFixture();
			const filePath = join(dir, item.name);
			const first = await runCodelintText({ cwd: dir, filePath, text: item.content });
			const second = await runCodelintText({ cwd: dir, filePath, text: first.content });
			expect(second.content).toBe(first.content);
		});
	}
	it("语法错误时不会改动有问题的代码", async() => {
		const dir = createFixture();
		const text = "const a = ;\n";
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "broken.ts"),
			text
		});
		expect(result.content.trimEnd()).toBe("const a = ;");
		expect(result.problems.length).toBeGreaterThan(0);
	});
	it("BOM 会被去掉", async() => {
		const dir = createFixture();
		const text = "﻿const a = 1;\n";
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "bom.ts"),
			text
		});
		expect(result.content.startsWith("﻿")).toBe(false);
		expect(result.content).toBe("const a = 1;");
	});
	it("CRLF 会被统一成 LF", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "crlf.json"),
			text: "{\r\n\t\"a\": 1\r\n}"
		});
		expect(result.content).not.toContain("\r");
	});
	it("超出长度限制时不会被处理", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "huge.txt"),
			text: "x".repeat(2_000_000)
		});
		expect(result.fixed).toBe(false);
	});
});