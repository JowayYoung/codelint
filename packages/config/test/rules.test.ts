import { ESLint } from "eslint";
import TypescriptEslint from "typescript-eslint";
import { describe, expect, it } from "vitest";

import { codelintPlugin } from "../src/rules";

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
					codelint: codelintPlugin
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
	it("排序命名导入成员并保留导入属性", async() => {
		const source = "import def, { type B, type A, c } from \"./x\" with { type: \"json\" };";
		const result = await lint(source, "sort-imports");
		expect(result.output).toBe([
			"import type { A, B } from \"./x\" with { type: \"json\" };",
			"import def, { c } from \"./x\" with { type: \"json\" };"
		].join("\n"));
	});
	it("命名导入按绑定名分区排序", async() => {
		const source = "import { helper, Button, MAX_SIZE, api, beta as gamma, zeta as Alpha } from \"./x\";";
		const result = await lint(source, "sort-imports");
		expect(result.output).toBe("import { zeta as Alpha, Button, api, beta as gamma, helper, MAX_SIZE } from \"./x\";");
	});
	it("副作用 js 导入按内部相对路径排序而不是样式组", async() => {
		const source = [
			"import \"pkg\";",
			"import \"./side\";",
			"import { a } from \"pkg\";",
			"import \"./style.css\";"
		].join("\n");
		const result = await lint(source, "sort-imports");
		expect(result.output).toBe([
			"import \"pkg\";",
			"import { a } from \"pkg\";",
			"",
			"import \"./side\";",
			"import \"./style.css\";"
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
			"export type { Beta };",
			"export { a, b };",
			"export { alpha, UPPER_CASE };"
		].join("\n");
		expect(result.output).toBe(expected);
	});
	it("export 成员按导出名分区排序", async() => {
		const source = "export { helper, Button, MAX_SIZE, zeta as Alpha };";
		const result = await lint(source, "sort-exports");
		expect(result.output).toBe("export { zeta as Alpha, Button, helper, MAX_SIZE };");
	});
	it("本地内联 type 成员拆成独立类型导出", async() => {
		const source = "export { type T, b };";
		const result = await lint(source, "sort-exports");
		expect(result.output).toBe([
			"export type { T };",
			"export { b };"
		].join("\n"));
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

describe("codelint/aggregate-exports", () => {
	it("多个 export 提取到文件末尾并区分 type 与普通导出", async() => {
		const source = [
			"export const b = 2;",
			"export interface A {}",
			"export function c() {}"
		].join("\n");
		const result = await lint(source, "aggregate-exports");
		const expected = [
			"const b = 2;",
			"interface A {}",
			"function c() {}",
			"",
			"export type { A };",
			"export { b, c };"
		].join("\n");
		expect(result.output).toBe(expected);
	});
	it("单个 export 时保持原样", async() => {
		const source = "export const a = 1;";
		const result = await lint(source, "aggregate-exports", false);
		expect(result.problems).toEqual([]);
	});
	it("单个导出回写到声明上", async() => {
		const source = "function foo() {}\nexport { foo };";
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toBe("export function foo() {}");
	});
	it("单个类型导出回写到声明上", async() => {
		const source = "interface A {}\nexport type { A };";
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toBe("export interface A {}");
	});
	it("单条声明导出多个名称时聚合", async() => {
		const source = "export const a = 1, b = 2;";
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toBe([
			"const a = 1, b = 2;",
			"",
			"export { a, b };"
		].join("\n"));
	});
	it("单个别名导出无法回写时保持原样", async() => {
		const source = "const a = 1;\nexport { a as b };";
		const result = await lint(source, "aggregate-exports", false);
		expect(result.problems).toEqual([]);
	});
	it("已经是末尾聚合形式时不报错", async() => {
		const source = [
			"const a = 1;",
			"const b = 2;",
			"",
			"export type { A };",
			"export { a, b };"
		].join("\n");
		const result = await lint(source, "aggregate-exports", false);
		expect(result.problems).toEqual([]);
	});
	it("保留 default 与 re-export 不做处理", async() => {
		const source = [
			"export { a } from \"./a\";",
			"export * from \"./b\";",
			"export default function main() {}"
		].join("\n");
		const result = await lint(source, "aggregate-exports", false);
		expect(result.problems).toEqual([]);
	});
	it("混合 type 成员的导出语句也会被拆分", async() => {
		const source = [
			"export const a = 1;",
			"export { type T, b };"
		].join("\n");
		const result = await lint(source, "aggregate-exports");
		const expected = [
			"const a = 1;",
			"",
			"export type { T };",
			"export { a, b };"
		].join("\n");
		expect(result.output).toBe(expected);
	});
	it("保留导出别名", async() => {
		const source = [
			"export const a = 1;",
			"export { b as c };"
		].join("\n");
		const result = await lint(source, "aggregate-exports");
		const expected = [
			"const a = 1;",
			"",
			"export { a, b as c };"
		].join("\n");
		expect(result.output).toBe(expected);
	});
	it("支持解构与多变量声明", async() => {
		const source = [
			"export const { a, b } = obj;",
			"export const [c] = arr;"
		].join("\n");
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toBe([
			"const { a, b } = obj;",
			"const [c] = arr;",
			"",
			"export { a, b, c };"
		].join("\n"));
	});
	it("文件中间的 export 会被移动到末尾", async() => {
		const source = [
			"export const a = 1;",
			"const x = 2;",
			"export const b = 3;",
			"const y = 4;"
		].join("\n");
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toBe([
			"const a = 1;",
			"const x = 2;",
			"const b = 3;",
			"const y = 4;",
			"",
			"export { a, b };"
		].join("\n"));
	});
	it("enum 归入普通导出，interface 归入类型导出", async() => {
		const source = [
			"export enum E { A }",
			"export interface I {}"
		].join("\n");
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toBe([
			"enum E { A }",
			"interface I {}",
			"",
			"export type { I };",
			"export { E };"
		].join("\n"));
	});
	it("保留文件末尾换行", async() => {
		const source = "export const a = 1;\nexport const b = 2;\n";
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toBe("const a = 1;\nconst b = 2;\n\nexport { a, b };\n");
	});
	it("成员过多时拆成多行", async() => {
		const names = Array.from({ length: 15 }, (_, index) => `value${String(index).padStart(2, "0")}`);
		const source = names.map(name => `export const ${name} = 1;`).join("\n");
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toContain("export {\n\tvalue00,");
		expect(result.output).toContain("\tvalue14\n};");
	});
	it("修复结果幂等", async() => {
		const source = "export const b = 2;\nexport interface A {}\nexport function c() {}";
		const once = await lint(source, "aggregate-exports");
		const twice = await lint(once.output, "aggregate-exports");
		expect(twice.output).toBe(once.output);
		expect(twice.problems).toEqual([]);
	});
	it("聚合导出成员按导出名分区排序", async() => {
		const source = [
			"export const helper = 1;",
			"export const Button = 2;",
			"export const MAX_SIZE = 3;",
			"const zeta = 4;",
			"export { zeta as Alpha };"
		].join("\n");
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toContain("export { zeta as Alpha, Button, helper, MAX_SIZE };");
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
	it("保留 hashbang 并移除其余注释", async() => {
		const source = [
			"#!/usr/bin/env node",
			"// top",
			"const a = 1;"
		].join("\n");
		const result = await lint(source, "no-comments");
		expect(result.output).toBe([
			"#!/usr/bin/env node",
			"const a = 1;"
		].join("\n"));
	});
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