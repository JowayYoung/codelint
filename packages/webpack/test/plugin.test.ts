import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { CodelintWebpackPlugin } from "../src/index";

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

async function runPlugin(root: string): Promise<Compilation> {
	let pending: Promise<void> | undefined = undefined;
	const compilation: Compilation = {
		errors: [],
		hooks: {
			processAssets: {
				tapPromise: (_options, handler) => {
					pending = handler();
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
		}
	};
	new CodelintWebpackPlugin().apply(compiler as never);
	await pending;
	return compilation;
}

describe("CodelintWebpackPlugin", () => {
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
});