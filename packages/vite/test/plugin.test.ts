import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "vite";
import { describe, expect, it } from "vitest";

import type { CodelintViteOptions } from "../src/index";
import { codelint } from "../src/index";

interface Recorder {
	context: {
		error: (message: string) => never
		warn: (message: string) => void
	}
	errors: string[]
	warnings: string[]
}

type BuildStart = (this: Recorder["context"]) => Promise<void>;
type ConfigResolved = (config: { command: "build" | "serve" }) => void;
type HotUpdate = (this: unknown, context: { file: string; server: unknown }) => void | Promise<void>;

function createRecorder(): Recorder {
	const errors: string[] = [];
	const warnings: string[] = [];
	return {
		context: {
			error: (message: string): never => {
				errors.push(message);
				throw new Error(message);
			},
			warn: (message: string) => {
				warnings.push(message);
			}
		},
		errors,
		warnings
	};
}

function createProject(files: Record<string, string>): string {
	const root = mkdtempSync(join(tmpdir(), "codelint-vite-"));
	for (const [name, content] of Object.entries(files)) {
		writeFileSync(join(root, name), content, "utf8");
	}
	return root;
}

async function runBuildStart(root: string, options: CodelintViteOptions = {}, command?: "build" | "serve"): Promise<Recorder> {
	const buildStart = resolveBuildStart(root, options, command);
	const recorder = createRecorder();
	await buildStart.call(recorder.context).catch(() => undefined);
	return recorder;
}

function resolveBuildStart(root: string, options: CodelintViteOptions = {}, command?: "build" | "serve"): BuildStart {
	const plugin = codelint({ cwd: root, ...options });
	if (command) {
		const configResolved = plugin.configResolved as unknown as ConfigResolved | undefined;
		if (!configResolved) {
			throw new Error("插件缺少 configResolved 钩子");
		}
		configResolved({ command });
	}
	const buildStart = plugin.buildStart as unknown as BuildStart | undefined;
	if (!buildStart) {
		throw new Error("插件缺少 buildStart 钩子");
	}
	return buildStart;
}

async function runHotUpdate(root: string, file: string, options: CodelintViteOptions = {}): Promise<string[]> {
	const plugin = codelint({ cwd: root, ...options });
	const hotUpdate = plugin.handleHotUpdate as unknown as HotUpdate | undefined;
	if (!hotUpdate) {
		throw new Error("插件缺少 handleHotUpdate 钩子");
	}
	const warnings: string[] = [];
	const context = {
		file,
		server: {
			config: {
				logger: {
					info: () => undefined,
					warn: (message: string) => {
						warnings.push(message);
					}
				}
			}
		}
	};
	await hotUpdate.call(context, { file, server: context.server });
	return warnings;
}

describe("codelint vite 插件", () => {
	it("发现 error 时中断构建", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const recorder = await runBuildStart(root);
		expect(recorder.errors.length).toBe(1);
		expect(recorder.errors[0]).toContain("no-unused-vars");
	});
	it("发现 error 时抛出让构建失败而不是降级为告警", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const buildStart = resolveBuildStart(root);
		const recorder = createRecorder();
		await expect(buildStart.call(recorder.context)).rejects.toThrow("已中断构建");
		expect(recorder.warnings.length).toBe(0);
	});
	it("没有问题时不报错", async() => {
		const root = createProject({
			"a.ts": "export const value = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const recorder = await runBuildStart(root);
		expect(recorder.errors.length).toBe(0);
	});
	it("没有配置文件时只告警不中断", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n"
		});
		const recorder = await runBuildStart(root);
		expect(recorder.errors.length).toBe(0);
		expect(recorder.warnings.length).toBe(1);
	});
	it("关掉构建期校验后不再检查", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const recorder = await runBuildStart(root, { lintOnBuild: false });
		expect(recorder.errors.length).toBe(0);
	});
	it("dev 服务启动时不跑构建期全量校验", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const recorder = await runBuildStart(root, {}, "serve");
		expect(recorder.errors.length).toBe(0);
		expect(recorder.warnings.length).toBe(0);
	});
	it("构建命令下仍然跑全量校验", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const recorder = await runBuildStart(root, {}, "build");
		expect(recorder.errors.length).toBe(1);
		expect(recorder.errors[0]).toContain("no-unused-vars");
	});
});

describe("codelint vite 插件 dev 模式", () => {
	it("变更文件时报告问题", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const warnings = await runHotUpdate(root, join(root, "a.ts"));
		expect(warnings.length).toBe(1);
		expect(warnings[0]).toContain("no-unused-vars");
	});
	it("没有问题时不报告", async() => {
		const root = createProject({
			"a.ts": "export const value = 1;",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const warnings = await runHotUpdate(root, join(root, "a.ts"));
		expect(warnings.length).toBe(0);
	});
	it("关掉 dev 校验后不报告", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const warnings = await runHotUpdate(root, join(root, "a.ts"), { lintOnDev: false });
		expect(warnings.length).toBe(0);
	});
	it("工作区外的文件不参与校验", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const warnings = await runHotUpdate(root, join(tmpdir(), "outside.ts"));
		expect(warnings.length).toBe(0);
	});
});

describe("codelint vite 插件 dev 服务启动", () => {
	it("工程里有 lint 错误时 dev 服务仍能启动", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const server = await createServer({
			configFile: false,
			logLevel: "silent",
			plugins: [codelint({ cwd: root })],
			root,
			server: { middlewareMode: true }
		});
		await server.close();
		expect(server.config.command).toBe("serve");
	});
});