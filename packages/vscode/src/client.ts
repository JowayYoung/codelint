import { Worker } from "node:worker_threads";

import type { LintRequest, LintResponse } from "./protocol";

interface PendingRequest {
	reject: (error: Error) => void
	resolve: (response: LintResponse) => void
}

class LintClient {
	private nextId = 1;
	private readonly pending = new Map<number, PendingRequest>();
	private worker: Worker | null = null;
	private settle(response: LintResponse): void {
		const pending = this.pending.get(response.id);
		if (!pending) {
			return;
		}
		this.pending.delete(response.id);
		pending.resolve(response);
	}
	private fail(error: Error): void {
		for (const pending of this.pending.values()) {
			pending.reject(error);
		}
		this.pending.clear();
	}
	private ensureWorker(): Worker | null {
		if (this.worker) {
			return this.worker;
		}
		try {
			const worker = new Worker(new URL("./worker.js", import.meta.url));
			worker.on("message", (response: LintResponse) => {
				this.settle(response);
			});
			worker.on("error", (error: Error) => {
				this.worker = null;
				this.fail(error);
			});
			worker.on("exit", () => {
				this.worker = null;
				this.fail(new Error("校验线程已退出"));
			});
			this.worker = worker;
			return worker;
		} catch(error) {
			this.fail(error instanceof Error ? error : new Error(String(error)));
			return null;
		}
	}
	warmup(): void {
		this.ensureWorker();
	}
	async request(request: Omit<LintRequest, "id">): Promise<LintResponse> {
		const worker = this.ensureWorker();
		if (!worker) {
			throw new Error("校验线程不可用");
		}
		const id = this.nextId++;
		return await new Promise<LintResponse>((resolve, reject) => {
			this.pending.set(id, { reject, resolve });
			worker.postMessage({ ...request, id });
		});
	}
	dispose(): void {
		this.fail(new Error("校验线程已关闭"));
		void this.worker?.terminate();
		this.worker = null;
	}
}

export { LintClient };