import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import type { CodelintViteOptions } from "../src/index";
import { codelint } from "../src/index";

interface Recorder {
	context: {
		error: (message: string) => void
		warn: (message: string) => void
	}
	errors: string[]
	warnings: string[]
}

type BuildStart = (this: Recorder["context"]) => void | Promise<void>;

function createRecorder(): Recorder {
	const errors: string[] = [];
	const warnings: string[] = [];
	return {
		context: {
			error: (message: string) => {
				errors.push(message);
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
	const plugin = codelint({ cwd: root, ...options });
	const buildStart = plugin.buildStart as unknown as BuildStart | undefined;
	if (!buildStart) {
		throw new Error("插件缺少 buildStart 钩子");
	}
	const recorder = createRecorder();
	await buildStart.call(recorder.context);
	return recorder;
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