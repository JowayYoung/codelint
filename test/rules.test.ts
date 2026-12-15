import { ESLint } from "eslint";
import TypescriptEslint from "typescript-eslint";
import { describe, expect, it } from "vitest";

import CodelintPlugin from "../src/rules";

async function lint(code: string, rule: string, fix = true): Promise<{ output: string; problems: ESLint.LintResult["messages"] }> {
	const eslint = new ESLint({
		fix,
		overrideConfig: [
			{
				files: ["**/*.ts"],
				languageOptions: {
					ecmaVersion: "latest",
					parser: TypescriptEslint.parser,
					sourceType: "module"
				},
				plugins: {
					codelint: CodelintPlugin
				},
				rules: {
					[`codelint/${rule}`]: "error"
				}
			}
		],
		overrideConfigFile: true
	});
	const [result] = await eslint.lintText(code, { filePath: "a.ts" });
	return {
		output: result.output ?? code,
		problems: result.messages
	};
}

describe("codelint/sort-imports", () => {
	it("按分组排序并拆分混合的 type 成员", async() => {
		const source = [
			"import { type Foo, bar } from \"pkg\";",
			"import { helper } from \"@/utils\";",
			"import Path from \"node:path\";",
			"import type { A } from \"other\";",
			"import \"./style.css\";"
		].join("\n");
		const result = await lint(source, "sort-imports");
		const expected = [
			"import type { A } from \"other\";",
			"import type { Foo } from \"pkg\";",
			"import Path from \"node:path\";",
			"import { bar } from \"pkg\";",
			"",
			"import { helper } from \"@/utils\";",
			"import \"./style.css\";"
		].join("\n");
		expect(result.output).toBe(expected);
	});
	it("已符合规范时不报错", async() => {
		const source = [
			"import type { A } from \"pkg\";",
			"import Path from \"node:path\";",
			"",
			"import { helper } from \"@/utils\";"
		].join("\n");
		const result = await lint(source, "sort-imports", false);
		expect(result.problems).toEqual([]);
	});
	it("拆分默认导入与 type 成员", async() => {
		const source = "import React, { type FC, useState } from \"react\";";
		const result = await lint(source, "sort-imports");
		expect(result.output).toBe([
			"import type { FC } from \"react\";",
			"import React, { useState } from \"react\";"
		].join("\n"));
	});
});

describe("codelint/sort-exports", () => {
	it("按类型与名称排序 export 语句及成员", async() => {
		const source = [
			"export { b, a };",
			"export type { Z, A } from \"./types\";",
			"export { type Beta, alpha, UPPER_CASE };"
		].join("\n");
		const result = await lint(source, "sort-exports");
		const expected = [
			"export type { A, Z } from \"./types\";",
			"export { a, b };",
			"export { type Beta, alpha, UPPER_CASE };"
		].join("\n");
		expect(result.output).toBe(expected);
	});
	it("多行 export 块重排成员", async() => {
		const source = [
			"export {",
			"\tb,",
			"\ta",
			"};"
		].join("\n");
		const result = await lint(source, "sort-exports");
		expect(result.output).toBe([
			"export {",
			"\ta,",
			"\tb",
			"};"
		].join("\n"));
	});
	it("包含非排序导出时整组保持原样", async() => {
		const source = [
			"export const b = 2;",
			"export { z, a };"
		].join("\n");
		const result = await lint(source, "sort-exports", false);
		expect(result.problems).toEqual([]);
	});
});

describe("codelint/no-blank-lines-in-function", () => {
	it("移除函数与箭头函数体内的空行", async() => {
		const source = [
			"function a() {",
			"\tconst x = 1;",
			"",
			"\treturn x;",
			"}",
			"const b = () => {",
			"\tconst y = 2;",
			"",
			"\treturn y;",
			"};"
		].join("\n");
		const result = await lint(source, "no-blank-lines-in-function");
		expect(result.output).toBe([
			"function a() {",
			"\tconst x = 1;",
			"\treturn x;",
			"}",
			"const b = () => {",
			"\tconst y = 2;",
			"\treturn y;",
			"};"
		].join("\n"));
	});
	it("保留模板字符串内的空行", async() => {
		const source = [
			"function c() {",
			"\tconst s = `a",
			"",
			"b`;",
			"",
			"\treturn s;",
			"}"
		].join("\n");
		const result = await lint(source, "no-blank-lines-in-function");
		expect(result.output).toBe([
			"function c() {",
			"\tconst s = `a",
			"",
			"b`;",
			"\treturn s;",
			"}"
		].join("\n"));
	});
});

describe("codelint/no-comments", () => {
	it("移除注释并保留三斜线指令", async() => {
		const source = [
			"/// <reference types=\"node\" />",
			"// top",
			"const a = 1; // inline",
			"/* block */",
			"function f() {",
			"\t// inside",
			"\treturn a; /* tail */",
			"}"
		].join("\n");
		const result = await lint(source, "no-comments");
		expect(result.output).toBe([
			"/// <reference types=\"node\" />",
			"const a = 1;",
			"function f() {",
			"\treturn a;",
			"}"
		].join("\n"));
	});
	it("移除多行块注释", async() => {
		const source = [
			"const a = 1;",
			"/**",
			" * doc",
			" */",
			"const b = 2;"
		].join("\n");
		const result = await lint(source, "no-comments");
		expect(result.output).toBe([
			"const a = 1;",
			"const b = 2;"
		].join("\n"));
	});
});