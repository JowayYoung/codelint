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

describe("codelint/sort-imports 边界情况", () => {
	it("命名空间导入不会被拆开", async() => {
		const source = [
			"import * as b from \"./b\";",
			"import * as a from \"./a\";"
		].join("\n");
		const result = await lint(source, "sort-imports");
		expect(result.output).toBe([
			"import * as a from \"./a\";",
			"import * as b from \"./b\";"
		].join("\n"));
	});
	it("默认导入与命名导入会按绑定名排序", async() => {
		const source = [
			"import z, { b } from \"./z\";",
			"import a, { c } from \"./a\";"
		].join("\n");
		const result = await lint(source, "sort-imports");
		expect(result.output).toBe([
			"import a, { c } from \"./a\";",
			"import z, { b } from \"./z\";"
		].join("\n"));
	});
	it("导入属性会被保留", async() => {
		const source = "import data from \"./a.json\" with { type: \"json\" };";
		const result = await lint(source, "sort-imports");
		expect(result.output).toBe(source);
	});
	it("顶部的 use client 指令会被保留", async() => {
		const source = [
			"\"use client\";",
			"",
			"import b from \"./b\";",
			"import a from \"./a\";"
		].join("\n");
		const result = await lint(source, "sort-imports");
		expect(result.output).toContain("\"use client\";");
		expect(result.output.indexOf("\"use client\";")).toBeLessThan(result.output.indexOf("import"));
	});
	it("整块前的独立注释不会阻止排序", async() => {
		const source = [
			"// 说明",
			"import b from \"./b\";",
			"import a from \"./a\";"
		].join("\n");
		const result = await lint(source, "sort-imports");
		expect(result.output).toBe([
			"// 说明",
			"import a from \"./a\";",
			"import b from \"./b\";"
		].join("\n"));
	});
	it("导入之间的注释会阻止排序", async() => {
		const source = [
			"import b from \"./b\";",
			"// 说明",
			"import a from \"./a\";"
		].join("\n");
		const result = await lint(source, "sort-imports");
		expect(result.output).toBe(source);
	});
	it("只有一条导入时不会改动", async() => {
		const source = "import a from \"./a\";";
		const result = await lint(source, "sort-imports");
		expect(result.output).toBe(source);
	});
});

describe("codelint/sort-exports 边界情况", () => {
	it("通配导出保持原样", async() => {
		const source = "export * from \"./a\";";
		const result = await lint(source, "sort-exports");
		expect(result.output).toBe(source);
	});
	it("默认导出保持原样", async() => {
		const source = "export default function run(): void {}";
		const result = await lint(source, "sort-exports");
		expect(result.output).toBe(source);
	});
	it("导出别名会被保留", async() => {
		const source = "export { b as b2, a as a2 } from \"./a\";";
		const result = await lint(source, "sort-exports");
		expect(result.output).toContain("a as a2");
		expect(result.output).toContain("b as b2");
	});
	it("类型导出排在普通导出之前", async() => {
		const source = [
			"export { b } from \"./a\";",
			"export type { T } from \"./t\";"
		].join("\n");
		const result = await lint(source, "sort-exports");
		expect(result.output).toBe([
			"export type { T } from \"./t\";",
			"export { b } from \"./a\";"
		].join("\n"));
	});
});

describe("codelint/aggregate-exports 边界情况", () => {
	it("默认导出不会被改动", async() => {
		const source = "export default function run(): void {}";
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toBe(source);
	});
	it("命名空间导出不会被改动", async() => {
		const source = "export * as ns from \"./a\";";
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toBe(source);
	});
	it("整体重新导出不会被改动", async() => {
		const source = "export { a, b } from \"./a\";";
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toBe(source);
	});
	it("接口与函数会按类型分区聚合", async() => {
		const source = [
			"export interface A {",
			"\ta: string;",
			"}",
			"export function run(): void {}"
		].join("\n");
		const result = await lint(source, "aggregate-exports");
		expect(result.output).toContain("export type { A }");
		expect(result.output).toContain("export { run }");
	});
});

describe("codelint/no-comments 边界情况", () => {
	it("文件末尾的注释会被移除", async() => {
		const source = "const a = 1;\n// 末尾";
		const result = await lint(source, "no-comments");
		expect(result.output).toBe("const a = 1;");
	});
	it("函数调用参数里的注释会被移除", async() => {
		const source = "run(\n\t1,\n\t// 说明\n\t2\n);";
		const result = await lint(source, "no-comments");
		expect(result.output).not.toContain("说明");
	});
	it("文档注释会被移除", async() => {
		const source = [
			"/**",
			" * 说明",
			" */",
			"export const a = 1;"
		].join("\n");
		const result = await lint(source, "no-comments");
		expect(result.output).not.toContain("说明");
	});
	it("字符串里的类注释不会被当成注释", async() => {
		const source = "export const a = \"// 不是注释\";";
		const result = await lint(source, "no-comments");
		expect(result.output).toBe(source);
	});
});

describe("codelint/no-blank-lines-in-function 边界情况", () => {
	it("嵌套函数里的空行也会被清理", async() => {
		const source = [
			"function outer(): void {",
			"\tfunction inner(): void {",
			"\t\tconst a = 1;",
			"",
			"\t\tconst b = 2;",
			"\t}",
			"}"
		].join("\n");
		const result = await lint(source, "no-blank-lines-in-function");
		expect(result.output).not.toContain("\n\n");
	});
	it("函数体外的空行会被保留", async() => {
		const source = [
			"const a = 1;",
			"",
			"export const b = 2;"
		].join("\n");
		const result = await lint(source, "no-blank-lines-in-function");
		expect(result.output).toBe(source);
	});
	it("多个空行会被合并成一行", async() => {
		const source = [
			"function run(): void {",
			"\tconst a = 1;",
			"",
			"",
			"\tconst b = 2;",
			"}"
		].join("\n");
		const result = await lint(source, "no-blank-lines-in-function");
		expect(result.output).toBe([
			"function run(): void {",
			"\tconst a = 1;",
			"\tconst b = 2;",
			"}"
		].join("\n"));
	});
});