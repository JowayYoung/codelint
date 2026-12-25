import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const harness = vi.hoisted(() => ({
	exits: [] as number[]
}));

vi.mock("node:process", async importOriginal => {
	const actual = await importOriginal<Record<string, unknown>>();
	return {
		...actual,
		exit: (code?: number) => {
			harness.exits.push(code ?? 0);
		}
	};
});

const { createProgram } = await import("../src/program");

function createFixture(files: Record<string, string> = {}): string {
	const dir = mkdtempSync(join(tmpdir(), "codelint-cli-"));
	for (const [name, content] of Object.entries(files)) {
		const path = join(dir, name);
		mkdirSync(join(path, ".."), { recursive: true });
		writeFileSync(path, content, "utf8");
	}
	return dir;
}

async function run(args: string[], options: { waitExit?: boolean } = {}): Promise<void> {
	const program = createProgram("1.0.0");
	program.parse(["node", "codelint", ...args]);
	if (options.waitExit !== false) {
		await vi.waitFor(() => {
			expect(harness.exits.length).toBeGreaterThan(0);
		}, { interval: 50, timeout: 60000 });
	}
	await new Promise(resolve => {
		setTimeout(resolve, 50);
	});
}

let logs: string[] = [];

beforeEach(() => {
	harness.exits.length = 0;
	logs = [];
	vi.spyOn(console, "log").mockImplementation((...args: unknown[]) => {
		logs.push(args.map(String).join(" "));
	});
});

describe("命令行执行", () => {
	it("没有配置文件时会报错并以非零码退出", async() => {
		const dir = createFixture();
		await run(["--root", dir]);
		expect(harness.exits).toEqual([1]);
		expect(logs.some(log => log.includes("未找到配置文件"))).toBe(true);
	});
	it("校验通过时以零码退出", async() => {
		const dir = createFixture({
			"a.ts": "export const a = 1;",
			"codelint.config.json": JSON.stringify({ eslint: { enable: true } })
		});
		await run(["--root", dir]);
		expect(harness.exits).toEqual([0]);
	});
	it("发现错误时以一码退出", async() => {
		const dir = createFixture({
			"a.ts": "debugger;\n",
			"codelint.config.json": JSON.stringify({ eslint: { enable: true } })
		});
		await run(["--root", dir]);
		expect(harness.exits).toEqual([1]);
	});
	it("lint 子命令会运行全部启用的校验器", async() => {
		const dir = createFixture({
			"a.ts": "export const a = 1;",
			"codelint.config.json": JSON.stringify({ eslint: { enable: true } })
		});
		await run(["lint", "--root", dir]);
		expect(logs.some(log => log.includes("Eslint"))).toBe(true);
	});
	it("单独运行某个校验器时只输出该校验器", async() => {
		const dir = createFixture({
			"a.ts": "export const a = 1;",
			"b.css": ".a {\n\tcolor: red;\n}",
			"codelint.config.json": JSON.stringify({
				eslint: { enable: true },
				stylelint: { enable: true }
			})
		});
		await run(["stylelint", "--root", dir]);
		expect(logs.some(log => log.includes("Stylelint"))).toBe(true);
		expect(logs.some(log => log.includes("Eslint"))).toBe(false);
	});
	it("quiet 选项会隐藏逐条问题", async() => {
		const dir = createFixture({
			"a.ts": "debugger;\n",
			"codelint.config.json": JSON.stringify({ eslint: { enable: true } })
		});
		await run(["--quiet", "--root", dir]);
		expect(logs.some(log => log.includes("debugger"))).toBe(false);
	});
	it("init 子命令会生成配置文件", async() => {
		const dir = createFixture();
		await run(["--root", dir, "init"], { waitExit: false });
		expect(existsSync(join(dir, "codelint.config.yaml"))).toBe(true);
		expect(readFileSync(join(dir, "codelint.config.yaml"), "utf8")).toContain("eslint:");
	});
	it("init 已存在配置时不会覆盖", async() => {
		const dir = createFixture({
			"codelint.config.json": "{\"eslint\":{\"enable\":false}}"
		});
		await run(["--root", dir, "init"], { waitExit: false });
		expect(readFileSync(join(dir, "codelint.config.json"), "utf8")).toBe("{\"eslint\":{\"enable\":false}}");
		expect(existsSync(join(dir, "codelint.config.yaml"))).toBe(false);
	});
	it("指定配置文件路径时会使用该文件", async() => {
		const dir = createFixture({
			"a.ts": "export const a = 1;",
			"custom.json": JSON.stringify({ eslint: { enable: true } })
		});
		await run(["--config", join(dir, "custom.json"), "--root", dir]);
		expect(harness.exits).toEqual([0]);
	});
	it("相对路径在当前目录找不到时会回退到根目录解析", async() => {
		const dir = createFixture({
			"codelint.config.json": JSON.stringify({ eslint: { enable: true } }),
			"src/only-here.ts": "debugger;\n"
		});
		await run(["--root", dir, "src/only-here.ts"]);
		expect(logs.some(log => log.includes("路径不存在"))).toBe(false);
		expect(logs.some(log => log.includes("debugger"))).toBe(true);
	});
	it("相对路径会按当前目录解析", async() => {
		const dir = createFixture({
			"codelint.config.json": JSON.stringify({ eslint: { enable: true } }),
			"src/only-here.ts": "debugger;\n"
		});
		const target = relative(process.cwd(), join(dir, "src/only-here.ts"));
		await run(["--root", dir, target]);
		expect(logs.some(log => log.includes("路径不存在"))).toBe(false);
		expect(logs.some(log => log.includes("debugger"))).toBe(true);
	});
	it("同名文件同时存在于当前目录与根目录时按根目录解析", async() => {
		const dir = createFixture({
			"codelint.config.json": JSON.stringify({ eslint: { enable: true } }),
			"vitest.config.ts": "debugger;\n"
		});
		await run(["--root", dir, "vitest.config.ts"]);
		expect(logs.some(log => log.includes("debugger"))).toBe(true);
	});
});