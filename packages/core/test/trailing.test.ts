import { describe, expect, it } from "vitest";

import { findTrailingRegions, getModifiedLineIndexes, trimTrailingSpaces } from "../src/utils";

describe("findTrailingRegions", () => {
	it("找出每行末尾的空格与制表符", () => {
		expect(findTrailingRegions("a  \nb\t\nc")).toEqual([
			{ end: 3, start: 1 },
			{ end: 6, start: 5 }
		]);
	});
	it("末行没有换行时也能匹配", () => {
		expect(findTrailingRegions("a  ")).toEqual([{ end: 3, start: 1 }]);
	});
	it("crlf 文件的空白同样会被匹配", () => {
		expect(findTrailingRegions("a  \r\nb")).toEqual([{ end: 3, start: 1 }]);
	});
	it("默认会匹配只由空白组成的空行", () => {
		expect(findTrailingRegions("a  \n   \nb")).toEqual([
			{ end: 3, start: 1 },
			{ end: 7, start: 4 }
		]);
	});
	it("关闭空行后不会匹配只由空白组成的行", () => {
		expect(findTrailingRegions("a  \n   \nb", { includeEmptyLines: false })).toEqual([{ end: 3, start: 1 }]);
	});
	it("支持自定义匹配模式", () => {
		expect(findTrailingRegions("a \t \nb", { pattern: "[ \\t]+" })).toEqual([{ end: 4, start: 1 }]);
	});
	it("非法模式会回退到默认模式", () => {
		expect(findTrailingRegions("a  \n", { pattern: "(?<trailing>" })).toEqual([{ end: 3, start: 1 }]);
	});
	it("没有行尾空格时返回空数组", () => {
		expect(findTrailingRegions("a\nb\n")).toEqual([]);
	});
});

describe("trimTrailingSpaces", () => {
	it("清理行尾空格并返回清理数量", () => {
		const result = trimTrailingSpaces("a  \nb\t\n");
		expect(result.content).toBe("a\nb\n");
		expect(result.count).toBe(2);
	});
	it("清理纯空白行", () => {
		const result = trimTrailingSpaces("a\n   \nb\n");
		expect(result.content).toBe("a\n\nb\n");
		expect(result.count).toBe(1);
	});
	it("保留行首与行中间的空格", () => {
		const result = trimTrailingSpaces("  a b  \n");
		expect(result.content).toBe("  a b\n");
	});
	it("没有行尾空格时内容保持不变", () => {
		const result = trimTrailingSpaces("a\nb\n");
		expect(result.content).toBe("a\nb\n");
		expect(result.count).toBe(0);
	});
});

describe("getModifiedLineIndexes", () => {
	it("定位被修改的行", () => {
		expect([...getModifiedLineIndexes("a\nb\nc", "a\nB\nc")]).toEqual([1]);
	});
	it("定位新增的行", () => {
		expect([...getModifiedLineIndexes("a\nc", "a\nb\nc")]).toEqual([1]);
	});
	it("内容一致时没有修改行", () => {
		expect([...getModifiedLineIndexes("a\nb", "a\nb")]).toEqual([]);
	});
	it("末尾新增的行也算修改", () => {
		expect([...getModifiedLineIndexes("a\nb", "a\nb\nc")]).toEqual([2]);
	});
});