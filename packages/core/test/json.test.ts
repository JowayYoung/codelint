import { describe, expect, it } from "vitest";

import { formatJson, hasJsonComment, offsetToPosition } from "../src/utils";

describe("formatJson", () => {
	it("字段按字母升序排列", () => {
		const result = formatJson("{\"name\":\"demo\",\"version\":\"1.0.0\",\"description\":\"a demo\"}");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("{\n\t\"description\": \"a demo\",\n\t\"name\": \"demo\",\n\t\"version\": \"1.0.0\"\n}");
	});
	it("缩进使用 tab 且对象与数组一律展开", () => {
		const result = formatJson("{\"list\":[\"a\",\"b\"],\"nested\":{\"x\":1}}");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("{\n\t\"list\": [\n\t\t\"a\",\n\t\t\"b\"\n\t],\n\t\"nested\": {\n\t\t\"x\": 1\n\t}\n}");
	});
	it("保留数字的原始写法", () => {
		const result = formatJson("{\"a\":1e10,\"b\":0.50}");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("{\n\t\"a\": 1e10,\n\t\"b\": 0.50\n}");
	});
	it("保留字符串与字段名的原始转义写法", () => {
		const result = formatJson("{\"s\":\"\\u0041\\/b\"}");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("{\n\t\"s\": \"\\u0041\\/b\"\n}");
	});
	it("整数字段名保持字典序而不是数字序", () => {
		const result = formatJson("{\"10\":\"a\",\"2\":\"b\",\"1\":\"c\"}");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("{\n\t\"1\": \"c\",\n\t\"10\": \"a\",\n\t\"2\": \"b\"\n}");
	});
	it("空对象与空数组保持紧凑写法", () => {
		const result = formatJson("{\"a\":{},\"b\":[]}");
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("{\n\t\"a\": {},\n\t\"b\": []\n}");
	});
	it("格式化后去掉文件末尾换行", () => {
		const withNewline = formatJson("{\"a\":1}\n");
		expect(withNewline.content).toBe("{\n\t\"a\": 1\n}");
		const withBlankLine = formatJson("{\"a\":1}\n\n");
		expect(withBlankLine.content).toBe("{\n\t\"a\": 1\n}");
		const withoutNewline = formatJson("{\"a\":1}");
		expect(withoutNewline.content).toBe("{\n\t\"a\": 1\n}");
	});
	it("语法错误能定位到行列", () => {
		const result = formatJson("{\"a\":}");
		expect(result.errors.length).toBeGreaterThan(0);
		expect(result.errors[0].line).toBe(1);
		expect(result.errors[0].column).toBeGreaterThan(0);
	});
	it("json 尾随逗号会被移除且仍会被报错", () => {
		const result = formatJson("{\n\t\"a\": 1,\n\n}\n\n");
		expect(result.errors.length).toBe(1);
		expect(result.errors[0].message).toBe("JSON 不允许尾随逗号");
		expect(result.content).toBe("{\n\t\"a\": 1\n}");
	});
	it("json 带注释时尾随逗号同样会被移除", () => {
		const result = formatJson("{\n\t// 注释\n\t\"a\": 1,\n\n}\n\n");
		expect(result.errors.length).toBe(1);
		expect(result.hasComment).toBe(true);
		expect(result.content).toBe("{\n\t// 注释\n\t\"a\": 1\n}");
	});
	it("json 尾随逗号与其他语法错误同时存在时不修复", () => {
		const source = "{\"a\":1,,}";
		const result = formatJson(source);
		expect(result.errors.length).toBeGreaterThan(0);
		expect(result.content).toBe(source);
	});
	it("带注释的文件只做语法校验", () => {
		const result = formatJson("{\n\t// 注释\n\t\"a\": 1\n}\n");
		expect(result.errors).toEqual([]);
		expect(result.hasComment).toBe(true);
	});
	it("带注释的文件会格式化但不重排字段", () => {
		const result = formatJson("{\n  // 注释\n  \"b\": 1,\n  \"a\": 2\n}\n");
		expect(result.errors).toEqual([]);
		expect(result.hasComment).toBe(true);
		expect(result.content).toBe("{\n\t// 注释\n\t\"b\": 1,\n\t\"a\": 2\n}");
	});
	it("带注释的文件会去掉末尾空行", () => {
		const result = formatJson("{\n\t// 注释\n\t\"a\": 1\n}\n\n\n");
		expect(result.content).toBe("{\n\t// 注释\n\t\"a\": 1\n}");
	});
	it("jsonc 允许尾随逗号", () => {
		const result = formatJson("{\"a\":1,}", { allowTrailingComma: true });
		expect(result.errors).toEqual([]);
	});
	it("jsonc 带注释允许保留尾随逗号", () => {
		const result = formatJson("{\n\t// 注释\n\t\"a\": 1,\n}", { allowTrailingComma: true });
		expect(result.errors).toEqual([]);
		expect(result.hasComment).toBe(true);
		expect(result.content).toBe("{\n\t// 注释\n\t\"a\": 1,\n}");
	});
	it("关闭排序后保持字段原序", () => {
		const result = formatJson("{\"version\":\"1.0.0\",\"name\":\"demo\"}", { sort: false });
		expect(result.errors).toEqual([]);
		expect(result.content).toBe("{\n\t\"version\": \"1.0.0\",\n\t\"name\": \"demo\"\n}");
	});
});

describe("hasJsonComment", () => {
	it("能识别行注释与块注释", () => {
		expect(hasJsonComment("{\"a\":1} // 注释")).toBe(true);
		expect(hasJsonComment("{/* 注释 */\"a\":1}")).toBe(true);
		expect(hasJsonComment("{\"a\":\"http://a.com\"}")).toBe(false);
	});
});

describe("offsetToPosition", () => {
	it("能换算行列号", () => {
		expect(offsetToPosition("abc\ndef", 5)).toEqual({
			column: 2,
			line: 2
		});
	});
});