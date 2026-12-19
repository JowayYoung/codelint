import type { TextDocument } from "vscode";
import { beforeEach, describe, expect, it } from "vitest";

import { TrailingSpaces } from "../src/trailing";
import { resetSettings, setSetting } from "./stub/vscode";

interface FakeEditor {
	document: TextDocument
	setDecorations: (type: unknown, ranges: unknown[]) => void
}

function createDocument(text: string, options: { languageId?: string; scheme?: string } = {}): TextDocument {
	return {
		isUntitled: false,
		languageId: options.languageId ?? "typescript",
		uri: {
			fsPath: "/tmp/a.ts",
			scheme: options.scheme ?? "file"
		},
		getText: () => text,
		positionAt: (offset: number) => {
			const lines = text.slice(0, offset).split("\n");
			return { character: lines[lines.length - 1].length, line: lines.length - 1 };
		}
	} as unknown as TextDocument;
}

function createEditor(text: string): FakeEditor & { calls: number } {
	let calls = 0;
	const editor = {
		calls: 0,
		document: createDocument(text),
		setDecorations: () => {
			calls++;
			editor.calls = calls;
		}
	};
	return editor;
}

describe("TrailingSpaces", () => {
	beforeEach(() => {
		resetSettings();
	});
	it("匹配行尾空格", () => {
		const spaces = new TrailingSpaces();
		const document = createDocument("const a = 1;   \nconst b = 2;\n");
		expect(spaces.getRegions(document)).toHaveLength(1);
	});
	it("没有行尾空格时没有匹配", () => {
		const spaces = new TrailingSpaces();
		const document = createDocument("const a = 1;\nconst b = 2;\n");
		expect(spaces.getRegions(document)).toHaveLength(0);
	});
	it("清理后不留行尾空格", () => {
		const spaces = new TrailingSpaces();
		const document = createDocument("const a = 1;   \nconst b = 2;\n");
		expect(spaces.trimDocument(document)).toBe("const a = 1;\nconst b = 2;\n");
	});
	it("跳过 markdown 与 mdx", () => {
		const spaces = new TrailingSpaces();
		expect(spaces.getRegions(createDocument("const a = 1;   \n", { languageId: "markdown" }))).toHaveLength(0);
		expect(spaces.getRegions(createDocument("const a = 1;   \n", { languageId: "mdx" }))).toHaveLength(0);
		expect(spaces.getRegions(createDocument("const a = 1;   \n"))).toHaveLength(1);
	});
	it("整体关闭后不匹配", () => {
		setSetting("codelint.enable", false);
		const spaces = new TrailingSpaces();
		expect(spaces.getRegions(createDocument("const a = 1;   \n"))).toHaveLength(0);
	});
	it("保存时才清理的判断跟着语言走", () => {
		const spaces = new TrailingSpaces();
		expect(spaces.shouldTrimOnSave(createDocument("x"))).toBe(true);
		expect(spaces.shouldTrimOnSave(createDocument("x", { languageId: "markdown" }))).toBe(false);
	});
	it("整体关闭后不清理", () => {
		setSetting("codelint.enable", false);
		const spaces = new TrailingSpaces();
		expect(spaces.shouldTrimOnSave(createDocument("x"))).toBe(false);
	});
	it("高亮区域没变时不会重复设置装饰", () => {
		const spaces = new TrailingSpaces();
		const editor = createEditor("const a = 1;   \n");
		spaces.highlight(editor as never);
		expect(editor.calls).toBe(1);
		spaces.highlight(editor as never);
		expect(editor.calls).toBe(1);
	});
	it("匹配区域变化时会重新设置装饰", () => {
		const spaces = new TrailingSpaces();
		const editor = createEditor("const a = 1;\n");
		spaces.highlight(editor as never);
		expect(editor.calls).toBe(1);
		editor.document = createDocument("const a = 1;  \n");
		spaces.highlight(editor as never);
		expect(editor.calls).toBe(2);
	});
});