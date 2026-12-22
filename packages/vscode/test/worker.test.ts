import { beforeEach, describe, expect, it, vi } from "vitest";

const harness = vi.hoisted(() => {
	const listeners: Array<(value: unknown) => void> = [];
	const messages: Array<{ id: number; needsFix?: boolean; problems: unknown[] }> = [];
	return {
		listeners,
		messages,
		port: {
			on: (event: string, listener: (value: unknown) => void) => {
				if (event === "message") {
					listeners.push(listener);
				}
			},
			postMessage: (value: { id: number; needsFix?: boolean; problems: unknown[] }) => {
				messages.push(value);
			}
		}
	};
});

vi.mock("node:worker_threads", () => ({ parentPort: harness.port }));

const api = vi.hoisted(() => ({
	runCodelintText: vi.fn()
}));

vi.mock("@yangzw/codelint-api", () => ({
	runCodelintText: api.runCodelintText,
	defaultCodelintConfig: () => ({}),
	findConfigFile: () => null,
	loadCodelintConfig: async() => await Promise.resolve({}),
	resolveCodelintConfig: () => ({})
}));

await import("../src/worker");

interface FakeRequest {
	filePath: string
	fix: boolean
	id: number
	root: string
	text: string
}

function send(filePath: string, request: Partial<FakeRequest> & { id: number }): void {
	harness.listeners[0]({
		fix: false,
		root: "/tmp",
		text: "const a = 1;",
		...request,
		filePath
	});
}

function ids(): number[] {
	return harness.messages.map(message => message.id);
}

beforeEach(() => {
	harness.messages.length = 0;
	api.runCodelintText.mockReset();
	api.runCodelintText.mockResolvedValue({ content: "const a = 1;", fixed: false, problems: [] });
});

describe("校验线程", () => {
	it("校验请求会返回对应编号的响应", async() => {
		api.runCodelintText.mockResolvedValue({ content: "x", fixed: false, needsFix: true, problems: [] });
		send("/tmp/a.ts", { id: 7 });
		await vi.waitFor(() => {
			expect(harness.messages).toHaveLength(1);
		});
		expect(harness.messages[0].id).toBe(7);
		expect(harness.messages[0].needsFix).toBe(true);
	});
	it("修复请求会返回修复后的内容", async() => {
		api.runCodelintText.mockResolvedValue({ content: "const a = 1;\n", fixed: true, problems: [] });
		send("/tmp/fix.ts", { fix: true, id: 3 });
		await vi.waitFor(() => {
			expect(harness.messages).toHaveLength(1);
		});
		expect(harness.messages[0].id).toBe(3);
	});
	it("校验出错时会返回错误信息", async() => {
		api.runCodelintText.mockRejectedValue(new Error("炸了"));
		send("/tmp/error.ts", { id: 5 });
		await vi.waitFor(() => {
			expect(harness.messages).toHaveLength(1);
		});
		expect(harness.messages[0].id).toBe(5);
	});
	it("同一文件的多个请求都会各自得到响应", async() => {
		send("/tmp/multi.ts", { id: 1 });
		send("/tmp/multi.ts", { id: 2 });
		send("/tmp/multi.ts", { id: 3 });
		await vi.waitFor(() => {
			expect(harness.messages).toHaveLength(3);
		});
		expect(ids().sort((left, right) => left - right)).toEqual([1, 2, 3]);
	});
	it("同一文件不同模式的请求都会各自得到响应", async() => {
		send("/tmp/mixed.ts", { fix: false, id: 1 });
		send("/tmp/mixed.ts", { fix: true, id: 2 });
		await vi.waitFor(() => {
			expect(harness.messages).toHaveLength(2);
		});
		expect(ids().sort((left, right) => left - right)).toEqual([1, 2]);
	});
	it("修复请求会带上请求里的文本", async() => {
		send("/tmp/text.ts", { fix: true, id: 1, text: "const a = 1;" });
		await vi.waitFor(() => {
			expect(api.runCodelintText).toHaveBeenCalled();
		});
		expect(api.runCodelintText.mock.calls[0][0]).toMatchObject({ fix: true, text: "const a = 1;" });
	});
	it("相同文本的重复修复请求会命中缓存", async() => {
		api.runCodelintText.mockResolvedValue({ content: "const a = 1;\n", fixed: true, problems: [] });
		send("/tmp/cache.ts", { fix: true, id: 1 });
		await vi.waitFor(() => {
			expect(harness.messages).toHaveLength(1);
		});
		send("/tmp/cache.ts", { fix: true, id: 2 });
		await vi.waitFor(() => {
			expect(harness.messages).toHaveLength(2);
		});
		expect(api.runCodelintText).toHaveBeenCalledTimes(1);
		expect(harness.messages[1].id).toBe(2);
	});
});