import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

import { discoverFiles, filterByIgnores, getLinterIgnores, getPrettierIgnores } from "../src/base";

function createFixture(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), "codelint-"));
	for (const [name, content] of Object.entries(files)) {
		const file = join(dir, name);
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, content, "utf8");
	}
	return dir;
}

describe("discoverFiles", () => {
	it("目标为 cwd 自身时只返回 cwd 内的文件", async() => {
		const dir = createFixture({
			"a.json": "{}",
			"b.json": "{}"
		});
		const files = await discoverFiles(dir, ["."]);
		expect(files).toEqual([join(dir, "a.json"), join(dir, "b.json")]);
	});
	it("目标为子目录时只返回该目录下的文件", async() => {
		const dir = createFixture({
			"a.json": "{}",
			"sub/b.json": "{}"
		});
		const files = await discoverFiles(dir, ["sub"]);
		expect(files).toEqual([join(dir, "sub/b.json")]);
	});
	it("目标是单个文件时只返回该文件", async() => {
		const dir = createFixture({
			"a.json": "{}",
			"b.json": "{}"
		});
		const files = await discoverFiles(dir, ["a.json"]);
		expect(files).toEqual([join(dir, "a.json")]);
	});
	it("不指定目标时按默认规则检索整个项目", async() => {
		const dir = createFixture({
			"a.json": "{}",
			"sub/b.json": "{}"
		});
		const files = await discoverFiles(dir);
		expect(files).toEqual([join(dir, "a.json"), join(dir, "sub/b.json")]);
	});
	it("不存在的目标会报错", async() => {
		const dir = createFixture({
			"a.json": "{}"
		});
		await expect(discoverFiles(dir, ["not-exist.json"])).rejects.toThrow("路径不存在");
	});
	it("工作区外的目标会被单独保留", async() => {
		const outside = createFixture({
			"out.json": "{}"
		});
		const dir = createFixture({
			"a.json": "{}"
		});
		const files = await discoverFiles(dir, [join(outside, "out.json")]);
		expect(files).toEqual([join(outside, "out.json")]);
	});
	it("内置忽略目录不会被检索", async() => {
		const dir = createFixture({
			"a.json": "{}",
			"dist/b.json": "{}",
			"node_modules/c.json": "{}"
		});
		const files = await discoverFiles(dir);
		expect(files).toEqual([join(dir, "a.json")]);
	});
});

describe("filterByIgnores", () => {
	it("忽略规则会过滤掉命中的文件", async() => {
		const dir = createFixture({
			"a.json": "{}",
			"legacy/b.json": "{}"
		});
		const files = await discoverFiles(dir);
		expect(filterByIgnores(dir, files, ["**/legacy/**"])).toEqual([join(dir, "a.json")]);
	});
	it("工作区外的文件不会被忽略规则过滤", () => {
		const dir = createFixture({});
		const outside = "/tmp/outside.json";
		expect(filterByIgnores(dir, [outside], ["**/*.json"])).toEqual([outside]);
	});
});

describe("getLinterIgnores", () => {
	it("内置忽略目录始终生效", () => {
		const ignores = getLinterIgnores("eslint");
		expect(ignores).toContain("node_modules");
		expect(ignores).toContain("dist");
	});
	it("锁文件对所有校验器统一排除", () => {
		for (const name of ["eslint", "stylelint", "markdownlint", "jsonlint", "yamllint", "htmllint", "prettier"] as const) {
			expect(getLinterIgnores(name)).toContain("pnpm-lock.yaml");
		}
	});
	it("会带上用户自定义的忽略规则", () => {
		expect(getLinterIgnores("eslint", ["custom/**"])).toContain("custom/**");
	});
});

describe("getPrettierIgnores", () => {
	it("会汇总所有校验器的忽略规则", () => {
		const config = {
			eslint: { enable: true, ignores: ["skip-eslint/**"] },
			htmllint: { enable: true, ignores: [] },
			jsonlint: { enable: true, ignores: [] },
			markdownlint: { enable: true, ignores: [] },
			prettier: { enable: true, ignores: ["skip-prettier/**"] },
			stylelint: { enable: true, ignores: [] },
			yamllint: { enable: true, ignores: [] }
		};
		const ignores = getPrettierIgnores(config);
		expect(ignores).toContain("skip-eslint/**");
		expect(ignores).toContain("skip-prettier/**");
		expect(ignores).toContain("node_modules");
	});
});