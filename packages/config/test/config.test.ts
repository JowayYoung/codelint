import { resolve } from "node:path";
import { ESLint } from "eslint";
import TypescriptEslint from "typescript-eslint";
import { describe, expect, it } from "vitest";

import { eslintConfig, markdownlintConfig, prettierConfig, stylelintConfig } from "../src/index";

function createEslint(): ESLint {
	return new ESLint({
		overrideConfig: [...eslintConfig, TypescriptEslint.configs.disableTypeChecked],
		overrideConfigFile: true
	});
}

describe("内置 Eslint 预设", () => {
	it("能处理 HTML 里的内联脚本", async() => {
		const results = await createEslint().lintText("<html><body><script>debugger;</script></body></html>", {
			filePath: resolve("a.html")
		});
		expect(results[0].messages.some(message => message.ruleId === "no-debugger")).toBe(true);
	});
	it("能处理 TypeScript 文件", async() => {
		const results = await createEslint().lintText("const msg = 'demo'\n", {
			filePath: resolve("a.ts")
		});
		expect(results[0].messages.some(message => message.ruleId === "@stylistic/quotes")).toBe(true);
	});
	it("能识别 import 顺序问题", async() => {
		const results = await createEslint().lintText("import { join } from \"node:path\";\nimport { existsSync } from \"node:fs\";\n", {
			filePath: resolve("a.ts")
		});
		expect(results[0].messages.some(message => message.ruleId === "codelint/sort-imports")).toBe(true);
	});
});

describe("其他校验器预设", () => {
	it("各自提供可用的配置对象", () => {
		expect(markdownlintConfig).toBeTypeOf("object");
		expect(prettierConfig).toBeTypeOf("object");
		expect(stylelintConfig).toBeTypeOf("object");
	});
});