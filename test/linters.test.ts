import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { lintEslint } from "../src/libs/eslint";
import { lintMarkdownlint } from "../src/libs/markdownlint";
import { lintStylelint } from "../src/libs/stylelint";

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
	it("检查出 ts 文件的格式问题", async() => {
		const dir = createFixture({
			"a.ts": "const msg = \"demo\"\n"
		});
		const result = await lintEslint({
			cwd: dir,
			files: [join(dir, "a.ts")],
			fix: false
		});
		expect(result.errorCount).toBeGreaterThan(0);
		expect(result.problems.some(problem => problem.rule === "@stylistic/semi")).toBe(true);
	});
	it("项目存在 tsconfig 时仍能检查 html 文件", async() => {
		const dir = createFixture({
			"a.html": "<!DOCTYPE html>\n<html>\n<head><title>x</title></head>\n<body><script>\nvar x = 1\n</script></body>\n</html>\n",
			"tsconfig.json": TSCONFIG
		});
		const result = await lintEslint({
			cwd: dir,
			files: [join(dir, "a.html")],
			fix: false
		});
		expect(result.problems.some(problem => problem.message.includes("Parsing error"))).toBe(false);
		expect(result.problems.some(problem => problem.rule === "no-var")).toBe(true);
	});
	it("项目存在 tsconfig 时仍能检查 vue 文件", async() => {
		const dir = createFixture({
			"a.vue": "<template>\n\t<div>{{ msg }}</div>\n</template>\n\n<script setup lang=\"ts\">\nconst msg = \"hi\"\n</script>\n",
			"tsconfig.json": TSCONFIG
		});
		const result = await lintEslint({
			cwd: dir,
			files: [join(dir, "a.vue")],
			fix: false
		});
		expect(result.problems.some(problem => problem.message.includes("Parsing error"))).toBe(false);
		expect(result.problems.some(problem => problem.rule === "@stylistic/semi")).toBe(true);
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
			files: [file],
			fix: true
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
});

describe("lintStylelint", () => {
	it("检查出 css 文件的格式问题", async() => {
		const dir = createFixture({
			"a.css": ".a {\n  color: #FFFFFF;\n}\n"
		});
		const result = await lintStylelint({
			cwd: dir,
			files: [join(dir, "a.css")],
			fix: false
		});
		expect(result.errorCount).toBeGreaterThan(0);
		expect(result.problems.some(problem => problem.rule === "color-hex-length")).toBe(true);
	});
	it("修复模式会改写 css 文件", async() => {
		const dir = createFixture({
			"a.css": ".a {\n  color: #FFFFFF;\n}\n"
		});
		const file = join(dir, "a.css");
		const result = await lintStylelint({
			cwd: dir,
			files: [file],
			fix: true
		});
		expect(result.fixedCount).toBe(1);
	});
});

describe("lintMarkdownlint", () => {
	it("检查出 markdown 文件的问题", async() => {
		const dir = createFixture({
			"a.md": "# 标题\n\n正文   \n"
		});
		const result = await lintMarkdownlint({
			cwd: dir,
			files: [join(dir, "a.md")],
			fix: false
		});
		expect(result.errorCount).toBeGreaterThan(0);
		expect(result.problems.some(problem => problem.rule === "MD009")).toBe(true);
	});
	it("检查出文件末尾空行", async() => {
		const dir = createFixture({
			"a.md": "# 标题\n\n正文\n"
		});
		const result = await lintMarkdownlint({
			cwd: dir,
			files: [join(dir, "a.md")],
			fix: false
		});
		expect(result.problems.some(problem => problem.rule === "format")).toBe(true);
	});
	it("修复模式会去掉行尾空格与末尾空行", async() => {
		const dir = createFixture({
			"a.md": "# 标题\n\n正文   \n"
		});
		const file = join(dir, "a.md");
		const result = await lintMarkdownlint({
			cwd: dir,
			files: [file],
			fix: true
		});
		expect(result.fixedCount).toBe(1);
		expect(readFileSync(file, "utf8")).toBe("# 标题\n\n正文");
	});
});