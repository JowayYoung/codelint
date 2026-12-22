import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import type { CodelintWebpackOptions } from "../src/index";
import { CodelintWebpackPlugin } from "../src/index";

const SOURCE_PATH = join(import.meta.dirname, "..", "src", "index.ts");

interface CompilerOverrides {
	modifiedFiles?: Set<string>
	watchMode?: boolean
}

interface Compilation {
	errors: Error[]
	hooks: {
		processAssets: {
			tapPromise: (options: unknown, handler: () => Promise<void>) => void
		}
	}
	warnings: Error[]
}

function createProject(files: Record<string, string>): string {
	const root = mkdtempSync(join(tmpdir(), "codelint-webpack-"));
	for (const [name, content] of Object.entries(files)) {
		writeFileSync(join(root, name), content, "utf8");
	}
	return root;
}

async function runPlugin(root: string, options: CodelintWebpackOptions = {}, overrides: CompilerOverrides = {}): Promise<Compilation> {
	const pending: Array<Promise<void>> = [];
	const compilation: Compilation = {
		errors: [],
		hooks: {
			processAssets: {
				tapPromise: (_options, handler) => {
					pending.push(handler());
				}
			}
		},
		warnings: []
	};
	const compiler = {
		context: root,
		hooks: {
			thisCompilation: {
				tap: (_name: string, handler: (value: Compilation) => void) => {
					handler(compilation);
				}
			}
		},
		modifiedFiles: overrides.modifiedFiles,
		watchMode: overrides.watchMode ?? false,
		webpack: {
			Compilation: {
				PROCESS_ASSETS_STAGE_REPORT: 5000
			}
		}
	};
	new CodelintWebpackPlugin(options).apply(compiler as never);
	await Promise.all(pending);
	return compilation;
}

describe("CodelintWebpackPlugin", () => {
	it("源码不对 webpack 做运行时导入", () => {
		const source = readFileSync(SOURCE_PATH, "utf8");
		expect(source).not.toMatch(/^import\s*\{[^}]*\}\s*from\s*"webpack";$/m);
		expect(source).not.toMatch(/^import\s+\w+\s+from\s+"webpack";$/m);
	});
	it("发现 error 时写入 compilation.errors", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const compilation = await runPlugin(root);
		expect(compilation.errors.length).toBe(1);
		expect(compilation.errors[0].message).toContain("no-unused-vars");
	});
	it("没有问题时不产生错误", async() => {
		const root = createProject({
			"a.ts": "export const value = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const compilation = await runPlugin(root);
		expect(compilation.errors.length).toBe(0);
	});
	it("没有配置文件时只告警", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n"
		});
		const compilation = await runPlugin(root);
		expect(compilation.errors.length).toBe(0);
		expect(compilation.warnings.length).toBe(1);
	});
	it("关掉构建期校验后不再检查", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const compilation = await runPlugin(root, { lintOnBuild: false });
		expect(compilation.errors.length).toBe(0);
	});
});

describe("CodelintWebpackPlugin dev 模式", () => {
	it("首次 watch 编译仍按构建模式校验", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const compilation = await runPlugin(root, {}, { watchMode: true });
		expect(compilation.errors.length).toBe(1);
		expect(compilation.errors[0].message).toContain("no-unused-vars");
	});
	it("变更文件时校验但不修改文件内容", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const file = join(root, "a.ts");
		const compilation = await runPlugin(root, {}, {
			modifiedFiles: new Set([file]),
			watchMode: true
		});
		expect(compilation.errors.length).toBe(0);
		expect(compilation.warnings.length).toBe(1);
		expect(compilation.warnings[0].message).toContain("no-unused-vars");
		expect(readFileSync(file, "utf8")).toBe("const unused = 1;\n");
	});
	it("没有问题时不产生警告", async() => {
		const root = createProject({
			"a.ts": "export const value = 1;",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const compilation = await runPlugin(root, {}, {
			modifiedFiles: new Set([join(root, "a.ts")]),
			watchMode: true
		});
		expect(compilation.warnings.length).toBe(0);
	});
	it("关掉 dev 校验后不再检查", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const compilation = await runPlugin(root, { lintOnDev: false }, {
			modifiedFiles: new Set([join(root, "a.ts")]),
			watchMode: true
		});
		expect(compilation.warnings.length).toBe(0);
	});
	it("工作区外的文件不参与校验", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const compilation = await runPlugin(root, {}, {
			modifiedFiles: new Set([join(tmpdir(), "outside.ts")]),
			watchMode: true
		});
		expect(compilation.warnings.length).toBe(0);
	});
	it("文件已被删除时跳过且不影响其它文件", async() => {
		const root = createProject({
			"a.ts": "const unused = 1;\n",
			"codelint.config.json": "{\"eslint\":{\"enable\":true}}"
		});
		const compilation = await runPlugin(root, {}, {
			modifiedFiles: new Set([join(root, "deleted.ts"), join(root, "a.ts")]),
			watchMode: true
		});
		expect(compilation.warnings.length).toBe(1);
		expect(compilation.warnings[0].message).toContain("no-unused-vars");
	});
});