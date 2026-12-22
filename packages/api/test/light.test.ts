import { describe, expect, it } from "vitest";

import { findTrailingRegions, getLinterNamesForFile, isFormatTarget, isLinterFile, isLockFile, isPrettierFile, isPrettierScope, keepsFieldOrder, trimRegions, trimTrailingSpaces, LINTER_NAMES } from "../src/light";

describe("@yangzw/codelint-api/light 轻量入口", () => {
	it("转导出全部校验器名称", () => {
		expect(LINTER_NAMES).toEqual([
			"eslint",
			"htmllint",
			"jsonlint",
			"markdownlint",
			"prettier",
			"stylelint",
			"yamllint"
		]);
	});
	it("能判断文件归属", () => {
		expect(isLinterFile("eslint", "a.ts")).toBe(true);
		expect(isLinterFile("stylelint", "a.css")).toBe(true);
		expect(isLinterFile("jsonlint", "a.json")).toBe(true);
		expect(isLinterFile("markdownlint", "a.md")).toBe(true);
		expect(isLinterFile("yamllint", "a.yaml")).toBe(true);
		expect(isLinterFile("htmllint", "a.html")).toBe(true);
	});
	it("能识别无人认领的纯文本", () => {
		expect(isFormatTarget("a.txt")).toBe(true);
		expect(isFormatTarget("a.ts")).toBe(false);
	});
	it("能识别 prettier 负责的文件", () => {
		expect(isPrettierFile("a.graphql")).toBe(true);
		expect(isPrettierFile("a.ts")).toBe(false);
		expect(isPrettierScope("a.graphql")).toBe(true);
		expect(isPrettierScope("a.ts")).toBe(false);
	});
	it("能识别锁文件", () => {
		expect(isLockFile("/tmp/pnpm-lock.yaml")).toBe(true);
		expect(isLockFile("/tmp/package-lock.json")).toBe(true);
		expect(isLockFile("/tmp/a.ts")).toBe(false);
	});
	it("能识别需要保留字段顺序的文件", () => {
		expect(keepsFieldOrder("/tmp/package.json")).toBe(true);
		expect(keepsFieldOrder("/tmp/other.json")).toBe(false);
	});
	it("能列出文件归属的所有校验器", () => {
		expect(getLinterNamesForFile("a.vue")).toEqual(["eslint", "stylelint"]);
		expect(getLinterNamesForFile("a.ts")).toEqual(["eslint"]);
	});
	it("能找出并清理行尾空白", () => {
		const regions = findTrailingRegions("const a = 1;   \n");
		expect(regions).toHaveLength(1);
		expect(trimRegions("const a = 1;   \n", regions)).toBe("const a = 1;\n");
		expect(trimTrailingSpaces("const a = 1;   \n").count).toBe(1);
	});
});