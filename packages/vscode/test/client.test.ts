import { beforeEach, describe, expect, it, vi } from "vitest";

interface FakeWorker {
	posted: unknown[]
	emit: (event: string, value?: unknown) => void
}

const harness = vi.hoisted(() => {
	const instances: Array<{
		posted: unknown[]
		emit: (event: string, value?: unknown) => void
	}> = [];
	return {
		failCreate: false,
		instances
	};
});

vi.mock("node:worker_threads", () => ({
	Worker: class {
		private readonly handlers = new Map<string, (value: unknown) => void>();
		readonly posted: unknown[] = [];
		constructor(public readonly url: URL) {
			if (harness.failCreate) {
				throw new Error("无法创建线程");
			}
			harness.instances.push({
				posted: this.posted,
				emit: (event: string, value?: unknown) => {
					this.handlers.get(event)?.(value);
				}
			});
		}
		on(event: string, handler: (value: unknown) => void): void {
			this.handlers.set(event, handler);
		}
		postMessage(message: unknown): void {
			this.posted.push(message);
		}
		terminate(): void {
			return undefined;
		}
	}
}));

const { LintClient } = await import("../src/client");

function current(): FakeWorker {
	return harness.instances[harness.instances.length - 1];
}

beforeEach(() => {
	harness.instances.length = 0;
	harness.failCreate = false;
});

describe("LintClient", () => {
	it("请求会把消息发给校验线程", async() => {
		const client = new LintClient();
		const pending = client.request({ filePath: "/tmp/a.ts", fix: false, root: "/tmp", text: "x" });
		await vi.waitFor(() => {
			expect(current().posted).toHaveLength(1);
		});
		expect(current().posted[0]).toMatchObject({ filePath: "/tmp/a.ts", fix: false });
		current().emit("message", { id: 1, problems: [] });
		await expect(pending).resolves.toMatchObject({ id: 1 });
	});
	it("多个请求会各自拿到自己的响应", async() => {
		const client = new LintClient();
		const first = client.request({ filePath: "/tmp/a.ts", fix: false, root: "/tmp", text: "x" });
		const second = client.request({ filePath: "/tmp/b.ts", fix: false, root: "/tmp", text: "y" });
		await vi.waitFor(() => {
			expect(current().posted).toHaveLength(2);
		});
		current().emit("message", { id: 2, problems: [] });
		current().emit("message", { id: 1, problems: [] });
		await expect(first).resolves.toMatchObject({ id: 1 });
		await expect(second).resolves.toMatchObject({ id: 2 });
	});
	it("校验线程出错时会拒绝所有请求", async() => {
		const client = new LintClient();
		const pending = client.request({ filePath: "/tmp/a.ts", fix: false, root: "/tmp", text: "x" });
		await vi.waitFor(() => {
			expect(current().posted).toHaveLength(1);
		});
		current().emit("error", new Error("线程崩了"));
		await expect(pending).rejects.toThrow("线程崩了");
	});
	it("校验线程退出时会拒绝所有请求", async() => {
		const client = new LintClient();
		const pending = client.request({ filePath: "/tmp/a.ts", fix: false, root: "/tmp", text: "x" });
		await vi.waitFor(() => {
			expect(current().posted).toHaveLength(1);
		});
		current().emit("exit");
		await expect(pending).rejects.toThrow("校验线程已退出");
	});
	it("预热会提前创建校验线程", () => {
		const client = new LintClient();
		client.warmup();
		expect(harness.instances).toHaveLength(1);
	});
	it("复用同一个校验线程", async() => {
		const client = new LintClient();
		client.warmup();
		const pending = client.request({ filePath: "/tmp/a.ts", fix: false, root: "/tmp", text: "x" });
		await vi.waitFor(() => {
			expect(current().posted).toHaveLength(1);
		});
		expect(harness.instances).toHaveLength(1);
		current().emit("message", { id: 1, problems: [] });
		await pending;
	});
	it("关闭时会拒绝未完成的请求", async() => {
		const client = new LintClient();
		const pending = client.request({ filePath: "/tmp/a.ts", fix: false, root: "/tmp", text: "x" });
		await vi.waitFor(() => {
			expect(current().posted).toHaveLength(1);
		});
		client.dispose();
		await expect(pending).rejects.toThrow("校验线程已关闭");
	});
	it("线程创建失败时会直接抛错", async() => {
		harness.failCreate = true;
		const client = new LintClient();
		await expect(client.request({ filePath: "/tmp/a.ts", fix: false, root: "/tmp", text: "x" })).rejects.toThrow("校验线程不可用");
	});
});