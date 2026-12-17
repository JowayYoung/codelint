import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { lintEslint, lintMarkdownlint, lintStylelint } from "../src/libs";

function createFixture(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), "easy-codelint-"));
	for (const [name, content] of Object.entries(files)) {
		writeFileSync(join(dir, name), content, "utf8");
	}
	return dir;
}

const TSCONFIG = JSON.stringify({
	compilerOptions: {
		module: "ESNext",
		moduleResolution: "bundler",
		noEmit: true,
		strict: true,
		target: "ES2022"
	},
	include: ["*.ts"]
});

describe("lintEslint", () => {
	it("自动修复 ts 文件的格式问题", async() => {
		const dir = createFixture({
			"a.ts": "const msg = \"demo\"\n"
		});
		const file = join(dir, "a.ts");
		const result = await lintEslint({
			cwd: dir,
			files: [file]
		});
		expect(result.fixedCount).toBe(1);
		expect(readFileSync(file, "utf8")).toBe("const msg = \"demo\";");
	});
	it("修复后仍会报出无法自动修复的问题", async() => {
		const dir = createFixture({
			"a.ts": "const unused = 1;\n"
		});
		const result = await lintEslint({
			cwd: dir,
			files: [join(dir, "a.ts")]
		});
		expect(result.problems.some(problem => problem.rule === "@typescript-eslint/no-unused-vars")).toBe(true);
	});
	it("项目存在 tsconfig 时仍能检查 html 文件", async() => {
		const dir = createFixture({
			"a.html": "<!DOCTYPE html>\n<html>\n<head><title>x</title></head>\n<body><script>\ndebugger;\n</script></body>\n</html>\n",
			"tsconfig.json": TSCONFIG
		});
		const result = await lintEslint({
			cwd: dir,
			files: [join(dir, "a.html")]
		});
		expect(result.problems.some(problem => problem.message.includes("Parsing error"))).toBe(false);
		expect(result.problems.some(problem => problem.rule === "no-debugger")).toBe(true);
	});
	it("项目存在 tsconfig 时仍能检查 vue 文件", async() => {
		const dir = createFixture({
			"a.vue": "<template>\n\t<div>{{ msg }}</div>\n</template>\n\n<script setup lang=\"ts\">\ndebugger;\n</script>\n",
			"tsconfig.json": TSCONFIG
		});
		const result = await lintEslint({
			cwd: dir,
			files: [join(dir, "a.vue")]
		});
		expect(result.problems.some(problem => problem.message.includes("Parsing error"))).toBe(false);
		expect(result.problems.some(problem => problem.rule === "no-debugger")).toBe(true);
	});
	it("内置格式化规则会排序 import 并移除注释与函数体内空行", async() => {
		const source = [
			"import { b } from \"./b\";",
			"import { a } from \"./a\";",
			"// top",
			"function run() {",
			"\tconst x = a + b;",
			"",
			"\treturn x;",
			"}"
		].join("\n");
		const dir = createFixture({
			"a.ts": source
		});
		const file = join(dir, "a.ts");
		await lintEslint({
			cwd: dir,
			files: [file]
		});
		expect(readFileSync(file, "utf8")).toBe([
			"import { a } from \"./a\";",
			"import { b } from \"./b\";",
			"function run() {",
			"\tconst x = a + b;",
			"\treturn x;",
			"}"
		].join("\n"));
	});
	it("tsconfig 未开启 allowJs 时 js 文件不会触发解析错误", async() => {
		const dir = createFixture({
			"a.js": "var x = 1;\nconsole.log(x)\n",
			"tsconfig.json": JSON.stringify({
				compilerOptions: {
					module: "ESNext",
					noEmit: true,
					strict: true,
					target: "ES2022"
				},
				include: ["*"]
			})
		});
		const result = await lintEslint({
			cwd: dir,
			files: [join(dir, "a.js")]
		});
		expect(result.problems.some(problem => problem.message.includes("Parsing error"))).toBe(false);
	});
	it("tsconfig 未收录的 cjsx 文件不会触发解析错误", async() => {
		const dir = createFixture({
			"a.cjsx": "import React from \"react\";\nexport default function App() { return <div>hi</div> }\n",
			"tsconfig.json": TSCONFIG
		});
		const result = await lintEslint({
			cwd: dir,
			files: [join(dir, "a.cjsx")]
		});
		expect(result.problems.some(problem => problem.message.includes("Parsing error"))).toBe(false);
	});
});

describe("lintStylelint", () => {
	it("自动修复 css 文件的格式问题", async() => {
		const dir = createFixture({
			"a.css": ".a {\n  color: #FFFFFF;\n}\n"
		});
		const file = join(dir, "a.css");
		const result = await lintStylelint({
			cwd: dir,
			files: [file]
		});
		expect(result.fixedCount).toBe(1);
		expect(readFileSync(file, "utf8")).toBe(".a {\n\tcolor: #fff;\n}");
	});
	it("自动修复会去掉 css 文件末尾空行", async() => {
		const dir = createFixture({
			"a.css": ".a {\n\tcolor: red;\n}\n\n"
		});
		const file = join(dir, "a.css");
		const result = await lintStylelint({
			cwd: dir,
			files: [file]
		});
		expect(result.fixedCount).toBe(1);
		expect(readFileSync(file, "utf8")).toBe(".a {\n\tcolor: red;\n}");
	});
	it("修复后仍会报出无法自动修复的问题", async() => {
		const dir = createFixture({
			"a.css": ".a {\n\tcolor: #ggg;\n}\n"
		});
		const result = await lintStylelint({
			cwd: dir,
			files: [join(dir, "a.css")]
		});
		expect(result.problems.some(problem => problem.rule === "color-no-invalid-hex")).toBe(true);
	});
});

describe("lintMarkdownlint", () => {
	it("自动修复 markdown 文件的行尾空格与末尾空行", async() => {
		const dir = createFixture({
			"a.md": "# 标题\n\n正文   \n"
		});
		const file = join(dir, "a.md");
		const result = await lintMarkdownlint({
			cwd: dir,
			files: [file]
		});
		expect(result.fixedCount).toBe(1);
		expect(readFileSync(file, "utf8")).toBe("# 标题\n\n正文");
	});
	it("修复后仍会报出无法自动修复的问题", async() => {
		const dir = createFixture({
			"a.md": "# 标题\n\n```\n代码\n```"
		});
		const result = await lintMarkdownlint({
			cwd: dir,
			files: [join(dir, "a.md")]
		});
		expect(result.problems.some(problem => problem.rule === "MD040")).toBe(true);
	});
	it("修复一个文件不会丢失其他文件的问题", async() => {
		const dir = createFixture({
			"a.md": "# 标题\n\n正文   \n",
			"b.md": "# 标题\n\n```\n代码\n```"
		});
		const result = await lintMarkdownlint({
			cwd: dir,
			files: [join(dir, "a.md"), join(dir, "b.md")]
		});
		expect(result.fixedCount).toBe(1);
		expect(result.problems.some(problem => problem.rule === "MD040")).toBe(true);
	});
	it("css 文件按标准 CSS 语法解析", async() => {
		const dir = createFixture({
			"a.css": "a {\n\tcolor: red; // scss\n}\n"
		});
		const result = await lintStylelint({
			cwd: dir,
			files: [join(dir, "a.css")]
		});
		expect(result.problems.some(problem => problem.message.includes("Unknown word"))).toBe(true);
	});
	it("不会读取用户目录下的 .stylelintignore", async() => {
		const dir = createFixture({
			".stylelintignore": "a.css\n",
			"a.css": "a{color:red}\n"
		});
		const file = join(dir, "a.css");
		const result = await lintStylelint({
			cwd: dir,
			files: [file]
		});
		expect(result.fixedCount).toBe(1);
		expect(readFileSync(file, "utf8")).toBe("a {\n\tcolor: red;\n}");
	});
	it("css 长样式值不折行且规则之间不插空行", async() => {
		const dir = createFixture({
			"a.css": ".a{background:linear-gradient(to right, red, orange, yellow, green, blue, indigo, violet)}\n.b{color:blue}\n"
		});
		const file = join(dir, "a.css");
		await lintStylelint({
			cwd: dir,
			files: [file]
		});
		expect(readFileSync(file, "utf8")).toBe([
			".a {",
			"\tbackground: linear-gradient(to right, red, orange, yellow, green, blue, indigo, violet);",
			"}",
			".b {",
			"\tcolor: blue;",
			"}"
		].join("\n"));
	});
});