import type { LintProblem } from "@yangzw/codelint-api/light";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createDocument, createUri, diagnosticCollections, executedCommands, fireChangeConfiguration, fireCloseDocument, fireOpenDocument, fireSaveDocument, fireTextChange, registeredCommands, resetStub, setSetting, statusMessages, window, workspace } from "./stub/vscode";

interface FakeResponse {
	content?: string
	error?: string
	needsFix?: boolean
	problems: LintProblem[]
}

const harness = vi.hoisted(() => ({
	onRequest: undefined as undefined | ((request: { filePath: string; fix: boolean; root: string; text: string }) => void),
	requests: [] as Array<{ filePath: string; fix: boolean; root: string; text: string }>,
	responses: [] as Array<{ content?: string; error?: string; needsFix?: boolean; problems: LintProblem[] }>,
	warmupCount: 0
}));

vi.mock("../src/client", () => {
	class LintClient {
		async request(request: { filePath: string; fix: boolean; root: string; text: string }): Promise<FakeResponse> {
			harness.requests.push(request);
			if (harness.onRequest) {
				harness.onRequest(request);
			}
			const next = harness.responses.shift();
			return await Promise.resolve(next ?? { id: 0, problems: [] });
		}
		dispose(): void {
			return undefined;
		}
		warmup(): void {
			harness.warmupCount += 1;
		}
	}
	return { LintClient };
});

const { activate } = await import("../src/index");

interface FakeContext {
	subscriptions: Array<{ dispose: () => void }>
}

function createContext(): FakeContext {
	return { subscriptions: [] };
}

function createProblem(overrides: Partial<LintProblem> = {}): LintProblem {
	return {
		column: 1,
		filePath: "/tmp/a.ts",
		line: 1,
		message: "问题",
		rule: "no-var",
		severity: "error",
		...overrides
	};
}

function getDiagnostics(uri: string): LintProblem[] {
	const collection = diagnosticCollections[0];
	return (collection?.get?.(uri) ?? []) as LintProblem[];
}

beforeEach(() => {
	resetStub();
	harness.onRequest = undefined;
	harness.requests.length = 0;
	harness.responses.length = 0;
	harness.warmupCount = 0;
	workspace.workspaceFolders = [{ uri: createUri("/tmp") }];
});

describe("扩展激活", () => {
	it("注册修复命令", () => {
		activate(createContext() as never);
		expect(registeredCommands.has("codelint.fixFile")).toBe(true);
	});
	it("有工作区时预热校验线程", () => {
		activate(createContext() as never);
		expect(harness.warmupCount).toBe(1);
	});
	it("没有工作区时不预热校验线程", () => {
		workspace.workspaceFolders = [];
		activate(createContext() as never);
		expect(harness.warmupCount).toBe(0);
	});
	it("激活时校验已打开的文档", async() => {
		const document = createDocument("const a = 1;", { path: "/tmp/a.ts" });
		workspace.textDocuments = [document];
		activate(createContext() as never);
		await vi.waitFor(() => {
			expect(harness.requests).toHaveLength(1);
		}, { interval: 20, timeout: 10000 });
		expect(harness.requests[0].filePath).toBe("/tmp/a.ts");
		expect(harness.requests[0].fix).toBe(false);
	});
});

describe("编辑时校验", () => {
	it("打开文档会发起校验", async() => {
		activate(createContext() as never);
		fireOpenDocument(createDocument("const a = 1;", { path: "/tmp/a.ts" }));
		await vi.waitFor(() => {
			expect(harness.requests).toHaveLength(1);
		}, { interval: 20, timeout: 10000 });
	});
	it("校验结果会写入诊断", async() => {
		harness.responses.push({ problems: [createProblem({ message: "发现问题" })] });
		activate(createContext() as never);
		const document = createDocument("const a = 1;", { path: "/tmp/a.ts" });
		fireOpenDocument(document);
		await vi.waitFor(() => {
			expect(diagnosticCollections).toHaveLength(1);
		}, { interval: 20, timeout: 10000 });
		await vi.waitFor(() => {
			expect(getDiagnostics(document.uri.toString())).toHaveLength(1);
		}, { interval: 20, timeout: 10000 });
	});
	it("校验出错时会清掉诊断", async() => {
		harness.responses.push({ error: "校验线程不可用", problems: [] });
		activate(createContext() as never);
		const document = createDocument("const a = 1;", { path: "/tmp/a.ts" });
		fireOpenDocument(document);
		await vi.waitFor(() => {
			expect(harness.requests).toHaveLength(1);
		}, { interval: 20, timeout: 10000 });
		await vi.waitFor(() => {
			expect(getDiagnostics(document.uri.toString())).toHaveLength(0);
		}, { interval: 20, timeout: 10000 });
	});
	it("关闭文档会清掉诊断", async() => {
		harness.responses.push({ problems: [createProblem()] });
		activate(createContext() as never);
		const document = createDocument("const a = 1;", { path: "/tmp/a.ts" });
		fireOpenDocument(document);
		await vi.waitFor(() => {
			expect(getDiagnostics(document.uri.toString())).toHaveLength(1);
		}, { interval: 20, timeout: 10000 });
		fireCloseDocument(document);
		expect(getDiagnostics(document.uri.toString())).toHaveLength(0);
	});
	it("整体关闭后不再发起校验", async() => {
		setSetting("codelint.enable", false);
		activate(createContext() as never);
		fireOpenDocument(createDocument("const a = 1;", { path: "/tmp/a.ts" }));
		await new Promise(resolve => {
			setTimeout(resolve, 30);
		});
		expect(harness.requests).toHaveLength(0);
	});
	it("关闭编辑时校验后不再发起校验", async() => {
		setSetting("codelint.lintOnChange", false);
		activate(createContext() as never);
		fireTextChange(createDocument("const a = 1;", { path: "/tmp/a.ts" }));
		await new Promise(resolve => {
			setTimeout(resolve, 30);
		});
		expect(harness.requests).toHaveLength(0);
	});
	it("不支持的协议不参与校验", async() => {
		activate(createContext() as never);
		fireOpenDocument(createDocument("const a = 1;", { path: "/tmp/a.ts", scheme: "output" }));
		await new Promise(resolve => {
			setTimeout(resolve, 30);
		});
		expect(harness.requests).toHaveLength(0);
	});
	it("文本变化后按延迟触发校验", async() => {
		setSetting("codelint.lintDelay", 10);
		activate(createContext() as never);
		fireTextChange(createDocument("const a = 1;", { path: "/tmp/a.ts" }));
		await vi.waitFor(() => {
			expect(harness.requests).toHaveLength(1);
		}, { interval: 20, timeout: 10000 });
	});
	it("配置变化后会重新校验所有文档", async() => {
		const document = createDocument("const a = 1;", { path: "/tmp/a.ts" });
		workspace.textDocuments = [document];
		activate(createContext() as never);
		await vi.waitFor(() => {
			expect(harness.requests).toHaveLength(1);
		}, { interval: 20, timeout: 10000 });
		fireChangeConfiguration("codelint");
		await vi.waitFor(() => {
			expect(harness.requests).toHaveLength(2);
		}, { interval: 20, timeout: 10000 });
	});
	it("关闭整体功能时会清空诊断并停止校验", async() => {
		harness.responses.push({ problems: [createProblem()] });
		activate(createContext() as never);
		const document = createDocument("const a = 1;", { path: "/tmp/a.ts" });
		fireOpenDocument(document);
		await vi.waitFor(() => {
			expect(getDiagnostics(document.uri.toString())).toHaveLength(1);
		}, { interval: 20, timeout: 10000 });
		setSetting("codelint.enable", false);
		fireChangeConfiguration("codelint");
		expect(getDiagnostics(document.uri.toString())).toHaveLength(0);
	});
});

describe("保存时修复", () => {
	it("保存时会带上修复结果", async() => {
		harness.responses.push({ content: "const a = 1;\n", problems: [] });
		activate(createContext() as never);
		const document = createDocument("const a = 1;", { path: "/tmp/a.ts" });
		const edits = await fireSaveDocument(document);
		expect(edits).toHaveLength(1);
		expect((edits[0] as { newText: string }).newText).toBe("\n");
	});
	it("保存时只替换有差异的片段", async() => {
		harness.responses.push({ content: "const a = 1;\nconst b = 2;", problems: [] });
		activate(createContext() as never);
		const document = createDocument("const a = 1;const b = 2;", { path: "/tmp/a.ts" });
		const edits = await fireSaveDocument(document);
		expect(edits).toHaveLength(1);
		const edit = edits[0] as { newText: string; range: { end: { character: number }; start: { character: number } } };
		expect(edit.newText).toBe("\n");
		expect(edit.range.start.character).toBe(12);
		expect(edit.range.end.character).toBe(12);
	});
	it("校验期间文档被改动时不写回修复结果", async() => {
		harness.responses.push({ content: "const a = 1;\n", problems: [] });
		activate(createContext() as never);
		const document = createDocument("const a = 1;", { path: "/tmp/a.ts" });
		harness.onRequest = () => {
			document.version += 1;
		};
		const edits = await fireSaveDocument(document);
		expect(edits).toHaveLength(0);
	});
	it("关闭保存时修复后不产生改动", async() => {
		setSetting("codelint.fixOnSave", false);
		activate(createContext() as never);
		const edits = await fireSaveDocument(createDocument("const a = 1;", { path: "/tmp/a.ts" }));
		expect(edits).toHaveLength(0);
	});
	it("修复失败时不产生改动", async() => {
		harness.responses.push({ error: "校验线程不可用", problems: [] });
		activate(createContext() as never);
		const edits = await fireSaveDocument(createDocument("const a = 1;", { path: "/tmp/a.ts" }));
		expect(edits).toHaveLength(0);
	});
	it("保存命令在文档未改动时也会发起修复并保存", async() => {
		harness.responses.push({ needsFix: false, problems: [] });
		activate(createContext() as never);
		const document = createDocument("const a = 1;", { path: "/tmp/a.ts" });
		fireOpenDocument(document);
		await vi.waitFor(() => {
			expect(harness.requests).toHaveLength(1);
		}, { interval: 20, timeout: 10000 });
		harness.responses.push({ content: "const a = 1;\n", problems: [] });
		let applied = 0;
		window.activeTextEditor = {
			document,
			edit: async() => {
				applied += 1;
				return await Promise.resolve(true);
			}
		};
		await registeredCommands.get("codelint.save")?.();
		expect(harness.requests).toHaveLength(2);
		expect(harness.requests[1].fix).toBe(true);
		expect(applied).toBe(1);
		expect(executedCommands).toEqual(["workbench.action.files.save"]);
	});
	it("保存命令无可修复内容时也会保存", async() => {
		activate(createContext() as never);
		const document = createDocument("const a = 1;", { path: "/tmp/a.ts" });
		let applied = 0;
		window.activeTextEditor = {
			document,
			edit: async() => {
				applied += 1;
				return await Promise.resolve(true);
			}
		};
		harness.responses.push({ content: "const a = 1;", problems: [] });
		await registeredCommands.get("codelint.save")?.();
		expect(applied).toBe(0);
		expect(executedCommands).toEqual(["workbench.action.files.save"]);
	});
});

describe("修复命令", () => {
	it("没有活动编辑器时不做任何事", async() => {
		activate(createContext() as never);
		await registeredCommands.get("codelint.fixFile")?.();
		expect(harness.requests).toHaveLength(0);
	});
	it("没有可修复内容时给出提示", async() => {
		harness.responses.push({ content: "const a = 1;", problems: [] });
		activate(createContext() as never);
		window.activeTextEditor = {
			document: createDocument("const a = 1;", { path: "/tmp/a.ts" }),
			edit: async() => await Promise.resolve(true)
		};
		await registeredCommands.get("codelint.fixFile")?.();
		expect(statusMessages).toHaveLength(1);
	});
	it("有可修复内容时会写回编辑器", async() => {
		harness.responses.push({ content: "const a = 1;\n", problems: [] });
		activate(createContext() as never);
		let applied = 0;
		window.activeTextEditor = {
			document: createDocument("const a = 1;", { path: "/tmp/a.ts" }),
			edit: async() => {
				applied += 1;
				return await Promise.resolve(true);
			}
		};
		await registeredCommands.get("codelint.fixFile")?.();
		expect(applied).toBe(1);
	});
	it("整体关闭时会给出提示", async() => {
		setSetting("codelint.enable", false);
		activate(createContext() as never);
		window.activeTextEditor = {
			document: createDocument("const a = 1;", { path: "/tmp/a.ts" }),
			edit: async() => await Promise.resolve(true)
		};
		await registeredCommands.get("codelint.fixFile")?.();
		expect(harness.requests).toHaveLength(0);
		expect(statusMessages).toHaveLength(1);
	});
});