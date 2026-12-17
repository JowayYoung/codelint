import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { lintPrettier, lintPrettierText, runLinters } from "../src/libs";

function createFixture(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), "easy-codelint-"));
	for (const [name, content] of Object.entries(files)) {
		writeFileSync(join(dir, name), content, "utf8");
	}
	return dir;
}

describe("lintPrettierText", () => {
	it("格式化 json5 并移除末尾换行", async() => {
		const dir = createFixture({});
		const result = await lintPrettierText({
			cwd: dir,
			filePath: join(dir, "a.json5"),
			text: "{a:1,b:2}\n"
		});
		expect(result.fixed).toBe(true);
		expect(result.problems).toEqual([]);
		expect(result.content).toBe("{ a: 1, b: 2 }");
	});
	it("格式化 graphql 并使用 tab 缩进", async() => {
		const dir = createFixture({});
		const result = await lintPrettierText({
			cwd: dir,
			filePath: join(dir, "a.graphql"),
			text: "query Q{a}\n\n"
		});
		expect(result.content).toBe("query Q {\n\ta\n}");
	});
	it("prettier 不支持的文件只移除末尾空行", async() => {
		const dir = createFixture({});
		const result = await lintPrettierText({
			cwd: dir,
			filePath: join(dir, "a.toml"),
			text: "a = 1\n\n\n"
		});
		expect(result.fixed).toBe(true);
		expect(result.content).toBe("a = 1");
	});
	it("格式化失败时报语法错误且不修改内容", async() => {
		const dir = createFixture({});
		const result = await lintPrettierText({
			cwd: dir,
			filePath: join(dir, "a.json5"),
			text: "{\n"
		});
		expect(result.fixed).toBe(false);
		expect(result.problems[0].rule).toBe("syntax");
		expect(result.problems[0].severity).toBe("error");
		expect(result.content).toBe("{\n");
	});
});

describe("lintPrettier", () => {
	it("跳过二进制文件", async() => {
		const dir = mkdtempSync(join(tmpdir(), "easy-codelint-"));
		const file = join(dir, "a.bin");
		writeFileSync(file, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x0a, 0x0a]));
		const result = await lintPrettier({
			cwd: dir,
			files: [file]
		});
		expect(result.fixedCount).toBe(0);
		expect(result.problems).toEqual([]);
	});
	it("runLinters 只处理未被其他校验器接管的文件并跳过忽略与锁文件", async() => {
		const dir = createFixture({
			"a.json5": "{a:1}\n",
			"codelint.config.ts": [
				"export default {",
				"\teslint: { enable: true, ignores: [\"ignored.toml\"] },",
				"\thtmllint: { enable: true, ignores: [] },",
				"\tjsonlint: { enable: true, ignores: [] },",
				"\tmarkdownlint: { enable: true, ignores: [] },",
				"\tprettier: { enable: true, ignores: [] },",
				"\tstylelint: { enable: true, ignores: [] },",
				"\tyamllint: { enable: true, ignores: [] }",
				"};"
			].join("\n"),
			"ignored.toml": "x=1\n\n",
			"yarn.lock": "foo@1:\n  version 1\n\n"
		});
		await runLinters({ cwd: dir, linters: ["prettier"] });
		expect(readFileSync(join(dir, "a.json5"), "utf8")).toBe("{ a: 1 }");
		expect(readFileSync(join(dir, "ignored.toml"), "utf8")).toBe("x=1\n\n");
		expect(readFileSync(join(dir, "yarn.lock"), "utf8")).toBe("foo@1:\n  version 1\n\n");
	});
});