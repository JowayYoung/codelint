import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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

async function runBuildStart(root: string, options: CodelintViteOptions = {}): Promise<Recorder> {
	const buildStart = resolveBuildStart(root, options);
	const recorder = createRecorder();
	await buildStart.call(recorder.context).catch(() => undefined);
	return recorder;
}

function resolveBuildStart(root: string, options: CodelintViteOptions = {}): BuildStart {
	const plugin = codelint({ cwd: root, ...options });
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