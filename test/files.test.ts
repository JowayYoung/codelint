import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { findFiles } from "../src/core/files";

// 在临时目录里准备测试文件
function createFixture(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), "easy-codelint-"));
	for (const [name, content] of Object.entries(files)) {
		const file = join(dir, name);
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, content, "utf8");
	}
	return dir;
}

describe("findFiles", () => {
	// 目标目录就是 cwd 时 relative 会得到空串，拼出的模式一旦带上前导斜杠
	// 就会变成扫全盘的 "/**/*"，直接把进程内存打满
	it("目标为 cwd 自身时只返回 cwd 内的文件", async() => {
		const dir = createFixture({
			"a.json": "{}",
			"b.json": "{}"
		});
		const files = await findFiles({
			cwd: dir,
			ignores: [],
			patterns: ["**/*.json"],
			targets: ["."]
		});
		expect(files).toEqual([join(dir, "a.json"), join(dir, "b.json")]);
	});

	it("目标为子目录时只返回该目录下的文件", async() => {
		const dir = createFixture({
			"a.json": "{}",
			"sub/b.json": "{}"
		});
		const files = await findFiles({
			cwd: dir,
			ignores: [],
			patterns: ["**/*.json"],
			targets: ["sub"]
		});
		expect(files).toEqual([join(dir, "sub/b.json")]);
	});

	it("目标是单个文件时只返回该文件", async() => {
		const dir = createFixture({
			"a.json": "{}",
			"b.json": "{}"
		});
		const files = await findFiles({
			cwd: dir,
			ignores: [],
			patterns: ["**/*.json"],
			targets: ["a.json"]
		});
		expect(files).toEqual([join(dir, "a.json")]);
	});

	it("不指定目标时按默认规则检索整个项目", async() => {
		const dir = createFixture({
			"a.json": "{}",
			"sub/b.json": "{}"
		});
		const files = await findFiles({
			cwd: dir,
			ignores: [],
			patterns: ["**/*.json"]
		});
		expect(files).toEqual([join(dir, "a.json"), join(dir, "sub/b.json")]);
	});

	it("忽略规则会过滤掉命中的文件", async() => {
		const dir = createFixture({
			"a.json": "{}",
			"legacy/b.json": "{}"
		});
		const files = await findFiles({
			cwd: dir,
			ignores: ["**/legacy/**"],
			patterns: ["**/*.json"]
		});
		expect(files).toEqual([join(dir, "a.json")]);
	});

	it("不存在的目标会被跳过", async() => {
		const dir = createFixture({
			"a.json": "{}"
		});
		const files = await findFiles({
			cwd: dir,
			ignores: [],
			patterns: ["**/*.json"],
			targets: ["not-exist.json"]
		});
		expect(files).toEqual([join(dir, "a.json")]);
	});
});