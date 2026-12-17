import { describe, expect, it } from "vitest";

import { formatYaml } from "../src/utils";

describe("formatYaml", () => {
	it("字段按字母升序排列", async() => {
		const result = await formatYaml("version: 1.0.0\nname: demo\n");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("name: demo\nversion: 1.0.0");
	});
	it("缩进使用两个空格", async() => {
		const result = await formatYaml("scripts:\n    build: echo hi\n");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("scripts:\n  build: echo hi");
	});
	it("序列使用两个空格缩进且保持原有顺序", async() => {
		const result = await formatYaml("list:\n    - b\n    - a\n");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("list:\n  - b\n  - a");
	});
	it("规范化引号风格", async() => {
		const result = await formatYaml("name: 'demo'\n");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("name: \"demo\"");
	});
	it("语法错误能定位到行列", async() => {
		const result = await formatYaml("name: demo\n  bad: [\n");
		expect(result.errors.length).toBeGreaterThan(0);
		expect(result.errors[0].line).toBeGreaterThan(0);
	});
	it("重复键会被报告为错误", async() => {
		const result = await formatYaml("name: a\nname: b\n");
		expect(result.errors.length).toBeGreaterThan(0);
		expect(result.errors[0].line).toBe(2);
	});
	it("锚点与块标量不会丢失", async() => {
		const source = "base: &base\n  a: 1\nchild:\n  <<: *base\n  b: 2\n";
		const result = await formatYaml(source);
		expect(result.errors).toEqual([]);
		expect(result.content).toContain("&base");
		expect(result.content).toContain("*base");
	});
	it("多文档会被完整保留", async() => {
		const result = await formatYaml("a: 1\n---\nb: 2\n");
		expect(result.errors).toEqual([]);
		expect(result.content).toContain("a: 1");
		expect(result.content).toContain("b: 2");
	});
	it("格式化后去掉文件末尾换行", async() => {
		const withNewline = await formatYaml("a: 1\n");
		expect(withNewline.content).toBe("a: 1");
		const withBlankLine = await formatYaml("a: 1\n\n");
		expect(withBlankLine.content).toBe("a: 1");
		const withoutNewline = await formatYaml("a: 1");
		expect(withoutNewline.content).toBe("a: 1");
	});
	it("含注释的文件只做格式化不重排字段", async() => {
		const result = await formatYaml("# 注释\nversion: 1.0.0\nname: demo\n");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("# 注释\nversion: 1.0.0\nname: demo");
	});
	it("含行尾注释的文件不重排字段", async() => {
		const result = await formatYaml("version: 1.0.0 # 版本\nname: demo\n");
		expect(result.errors).toEqual([]);
		expect(result.content).toContain("version: 1.0.0 # 版本");
		expect(result.content.indexOf("version")).toBeLessThan(result.content.indexOf("name"));
	});
	it("含锚点与别名的文档不排序且不崩溃", async() => {
		const result = await formatYaml("b: &x 1\na: *x\n");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("b: &x 1\na: *x");
	});
	it("含合并键的文档不排序", async() => {
		const result = await formatYaml("base: &base\n  z: 1\nchild:\n  b: 2\n  <<: *base\n");
		expect(result.errors).toEqual([]);
		expect(result.content).toContain("z: 1");
		expect(result.content.indexOf("z: 1")).toBeLessThan(result.content.indexOf("b: 2"));
	});
	it("多文档之间只保留一个分隔符", async() => {
		const result = await formatYaml("b: 1\na: 2\n---\nd: 1\nc: 2\n");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("a: 2\nb: 1\n---\nc: 2\nd: 1");
	});
});