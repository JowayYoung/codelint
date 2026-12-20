import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runCodelintText } from "../src/libs";

function createFixture(): string {
	return mkdtempSync(join(tmpdir(), "codelint-"));
}

describe("runCodelintText", () => {
	it("没有配置文件时默认开启全部校验器", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.json"),
			text: "{\"name\":\"demo\"}\n"
		});
		expect(result.fixed).toBe(true);
		expect(result.content).toBe("{\n\t\"name\": \"demo\"\n}");
	});
	it("json 会重排字段并改用 tab 缩进", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.json"),
			text: "{\"name\":\"demo\",\"version\":\"1.0.0\"}\n"
		});
		expect(result.content).toBe("{\n\t\"name\": \"demo\",\n\t\"version\": \"1.0.0\"\n}");
	});
	it("yaml 会重排字段并改用两个空格缩进", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.yaml"),
			text: "version: 1.0.0\nscripts:\n    build: echo hi\n"
		});
		expect(result.content).toBe("scripts:\n  build: echo hi\nversion: 1.0.0");
	});
	it("css 会修复颜色写法与缩进", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.css"),
			text: ".a {\n  color: #FFFFFF;\n}\n"
		});
		expect(result.content).toBe(".a {\n\tcolor: #fff;\n}");
	});
	it("css 会去掉末尾空行与新行", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.css"),
			text: ".a {\n\tcolor: red;\n}\n\n"
		});
		expect(result.content).toBe(".a {\n\tcolor: red;\n}");
	});
	it("css 没有末尾换行时不会报 prettier 警告", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.css"),
			fix: false,
			text: ".a {\n\tcolor: red;\n}"
		});
		expect(result.problems).toEqual([]);
	});
	it("markdown 会去掉行尾空格与末尾空行", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.md"),
			text: "# 标题\n\n正文   \n"
		});
		expect(result.content).toBe("# 标题\n\n正文");
	});
	it("ts 会排序 import 并移除注释", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			text: "import { b } from \"./b\";\nimport { a } from \"./a\";\n// 注释\n"
		});
		expect(result.content).toBe("import { a } from \"./a\";\nimport { b } from \"./b\";");
	});
	it("语法错误会被报出且不修改内容", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.json"),
			text: "{\"a\":}"
		});
		expect(result.fixed).toBe(false);
		expect(result.problems[0].rule).toBe("syntax");
		expect(result.problems[0].severity).toBe("error");
	});
	it("json 尾随逗号与空行会被自动修复", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.json"),
			text: "{\n\t// 注释\n\t\"a\": 1,\n\n}\n\n"
		});
		expect(result.fixed).toBe(true);
		expect(result.content).toBe("{\n\t// 注释\n\t\"a\": 1\n}");
		expect(result.problems).toEqual([]);
	});
	it("fix 为 false 时 json 尾随逗号会被报为可修复", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.json"),
			fix: false,
			text: "{\"a\":1,}\n"
		});
		expect(result.fixed).toBe(false);
		expect(result.content).toBe("{\"a\":1,}\n");
		expect(result.problems[0].fixable).toBe(true);
	});
	it("jsonc 尾随逗号不会报错", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.jsonc"),
			fix: false,
			text: "{\n\t// 注释\n\t\"a\": 1,\n}"
		});
		expect(result.fixed).toBe(false);
		expect(result.problems).toEqual([]);
	});
	it("问题会带上来源校验器名称", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.json"),
			text: "{\"a\":}\n"
		});
		expect(result.problems[0].linter).toBe("jsonlint");
	});
	it("被忽略的文件不会参与校验", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "package-lock.json"),
			text: "{\"name\":\"demo\"}"
		});
		expect(result.fixed).toBe(false);
		expect(result.problems).toEqual([]);
	});
	it("被忽略的文件仍会兜底清理格式", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.min.json"),
			text: "{\"name\":\"demo\"}  \n\n"
		});
		expect(result.fixed).toBe(true);
		expect(result.content).toBe("{\"name\":\"demo\"}");
		expect(result.problems).toEqual([]);
	});
	it("package.json 会格式化但不重排字段", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "package.json"),
			text: "{\"version\":\"1.0.0\",\"name\":\"demo\"}\n"
		});
		expect(result.content).toBe("{\n\t\"version\": \"1.0.0\",\n\t\"name\": \"demo\"\n}");
	});
	it("配置中禁用的校验器不会运行", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			config: {
				eslint: { enable: false, ignores: [] },
				htmllint: { enable: false, ignores: [] },
				jsonlint: { enable: false, ignores: [] },
				markdownlint: { enable: false, ignores: [] },
				prettier: { enable: false, ignores: [] },
				stylelint: { enable: false, ignores: [] },
				yamllint: { enable: false, ignores: [] }
			},
			cwd: dir,
			filePath: join(dir, "a.json"),
			text: "{\"name\":\"demo\"}"
		});
		expect(result.fixed).toBe(false);
		expect(result.content).toBe("{\"name\":\"demo\"}");
	});
	it("自定义忽略规则会生效", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			config: {
				eslint: { enable: true, ignores: [] },
				htmllint: { enable: true, ignores: [] },
				jsonlint: { enable: true, ignores: ["**/legacy/**"] },
				markdownlint: { enable: true, ignores: [] },
				prettier: { enable: true, ignores: [] },
				stylelint: { enable: true, ignores: [] },
				yamllint: { enable: true, ignores: [] }
			},
			cwd: dir,
			filePath: join(dir, "legacy", "a.json"),
			text: "{\"name\":\"demo\"}"
		});
		expect(result.fixed).toBe(false);
	});
	it("fix 为 false 时只校验不修改内容", async() => {
		const dir = createFixture();
		const text = "import { b } from \"./b\";\nimport { a } from \"./a\";\n// 注释\n";
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			fix: false,
			text
		});
		expect(result.fixed).toBe(false);
		expect(result.content).toBe(text);
	});
	it("fix 为 false 时可修复的问题也会被报出", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			fix: false,
			text: "import { b } from \"./b\";\nimport { a } from \"./a\";\n// 注释\n"
		});
		expect(result.problems.length).toBeGreaterThan(0);
		expect(result.problems.every(problem => problem.linter !== undefined)).toBe(true);
	});
	it("fix 为 false 时 css 问题会被报出", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.css"),
			fix: false,
			text: ".a {\n  color: #FFFFFF;\n}\n"
		});
		expect(result.fixed).toBe(false);
		expect(result.content).toBe(".a {\n  color: #FFFFFF;\n}\n");
		expect(result.problems.length).toBeGreaterThan(0);
	});
	it("fix 为 false 时 markdown 问题会被报出", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.md"),
			fix: false,
			text: "# 标题\n\n正文   \n"
		});
		expect(result.fixed).toBe(false);
		expect(result.problems.length).toBeGreaterThan(0);
	});
	it("fix 为 false 时无法修复的问题依然会被报出", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			fix: false,
			text: "const unused = 1;\n"
		});
		expect(result.problems.some(problem => problem.rule === "@typescript-eslint/no-unused-vars")).toBe(true);
	});
	it("干净文件不会被标记为需要修复", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.json"),
			fix: false,
			text: "{\n\t\"name\": \"demo\"\n}"
		});
		expect(result.needsFix).toBe(false);
	});
	it("格式不一致的文件会被标记为需要修复", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.json"),
			fix: false,
			text: "{\"name\":\"demo\"}\n"
		});
		expect(result.needsFix).toBe(true);
	});
	it("有可修复问题时会被标记为需要修复", async() => {
		const dir = createFixture();
		const result = await runCodelintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			fix: false,
			text: "const unused = 1;\n"
		});
		expect(result.needsFix).toBe(true);
	});
	it("修复后的内容不再需要修复", async() => {
		const dir = createFixture();
		const filePath = join(dir, "a.json");
		const fixed = await runCodelintText({
			cwd: dir,
			filePath,
			fix: true,
			text: "{\"name\":\"demo\"}\n"
		});
		expect(fixed.content).toBe("{\n\t\"name\": \"demo\"\n}");
		const recheck = await runCodelintText({
			cwd: dir,
			filePath,
			fix: false,
			text: fixed.content
		});
		expect(recheck.needsFix).toBe(false);
	});
	it("filePath 位于 cwd 外时会抛错", async() => {
		const dir = createFixture();
		await expect(runCodelintText({
			cwd: dir,
			filePath: join(tmpdir(), "outside.json"),
			text: "{\"name\":\"demo\"}\n"
		})).rejects.toThrow("filePath 必须位于 cwd 内");
	});
});