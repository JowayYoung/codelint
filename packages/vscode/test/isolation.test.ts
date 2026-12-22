import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..", "src");
const MAIN_THREAD_MODULES = ["client.ts", "diagnostic.ts", "index.ts", "protocol.ts", "trailing.ts"];

function read(name: string): string {
	return readFileSync(join(SRC, name), "utf8");
}

describe("线程隔离", () => {
	it("主线程模块不引入完整校验器依赖", () => {
		for (const name of MAIN_THREAD_MODULES) {
			expect(read(name)).not.toContain("from \"@yangzw/codelint-api\"");
		}
	});
	it("主线程模块只走轻量入口", () => {
		for (const name of MAIN_THREAD_MODULES) {
			expect(read(name)).not.toContain("from \"@yangzw/codelint-core\"");
		}
	});
	it("校验逻辑收在 worker 里", () => {
		expect(read("worker.ts")).toContain("from \"@yangzw/codelint-api\"");
	});
	it("主入口不静态引入 worker", () => {
		expect(read("index.ts")).not.toContain("from \"./worker\"");
	});
});