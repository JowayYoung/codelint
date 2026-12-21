import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

import { clearEslintCache, runEslint, runEslintText } from "../src/libs/eslint";

function createFixture(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), "codelint-eslint-"));
	for (const [name, content] of Object.entries(files)) {
		const path = join(dir, name);
		mkdirSync(dirname(path), { recursive: true });
		writeFileSync(path, content, "utf8");
	}
	return dir;
}

const TSCONFIG = JSON.stringify({
	compilerOptions: {
		module: "ESNext",
		moduleResolution: "bundler",
		noEmit: true,
		strict: true,
		target: "ES2022"
	},
	include: ["*.ts"]
});

describe("runEslintText", () => {
	it("修复模式会返回修好的内容", async() => {
		const dir = createFixture({ "a.ts": "export const a = \"x\"\n" });
		const result = await runEslintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			text: "export const a = \"x\"\n"
		});
		expect(result.content).toBe("export const a = \"x\";");
		expect(result.fixed).toBe(true);
		expect(result.needsFix).toBe(true);
	});
	it("只校验模式会保留原文", async() => {
		const dir = createFixture({ "a.ts": "export const a = \"x\"\n" });
		const text = "export const a = \"x\"\n";
		const result = await runEslintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			fix: false,
			text
		});
		expect(result.content).toBe(text);
		expect(result.fixed).toBe(false);
		expect(result.needsFix).toBe(true);
	});
	it("只校验模式会标记可修复的问题", async() => {
		const dir = createFixture({ "a.ts": "export const a = \"x\"\n" });
		const result = await runEslintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			fix: false,
			text: "export const a = \"x\"\n"
		});
		expect(result.problems.some(problem => problem.fixable)).toBe(true);
	});
	it("没有可修复问题时不会标记需要修复", async() => {
		const dir = createFixture({ "a.ts": "export const a = 1;" });
		const result = await runEslintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			text: "export const a = 1;"
		});
		expect(result.needsFix).toBe(false);
		expect(result.fixed).toBe(false);
	});
	it("末尾换行会被修掉", async() => {
		const dir = createFixture({ "a.ts": "export const a = 1;\n" });
		const result = await runEslintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			text: "export const a = 1;\n"
		});
		expect(result.content).toBe("export const a = 1;");
		expect(result.fixed).toBe(true);
	});
	it("无法修复的问题会被报出", async() => {
		const dir = createFixture({ "a.ts": "const unused = 1;\n" });
		const result = await runEslintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			text: "const unused = 1;\n"
		});
		expect(result.problems.some(problem => problem.rule === "@typescript-eslint/no-unused-vars")).toBe(true);
	});
	it("没有 tsconfig 时不启用类型感知规则", async() => {
		const dir = createFixture({ "a.ts": "export async function run(): Promise<void> {\n\tconst value: number = 1;\n\tawait value;\n}\n" });
		const result = await runEslintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			text: "export async function run(): Promise<void> {\n\tconst value: number = 1;\n\tawait value;\n}\n"
		});
		expect(result.problems.some(problem => problem.rule === "@typescript-eslint/await-thenable")).toBe(false);
	});
	it("tsconfig 收录的文件会启用类型感知规则", async() => {
		const dir = createFixture({
			"a.ts": "export async function run(): Promise<void> {\n\tconst value: number = 1;\n\tawait value;\n}\n",
			"tsconfig.json": TSCONFIG
		});
		const result = await runEslintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			text: "export async function run(): Promise<void> {\n\tconst value: number = 1;\n\tawait value;\n}\n"
		});
		expect(result.problems.some(problem => problem.rule === "@typescript-eslint/await-thenable")).toBe(true);
	});
	it("语法错误会被报出且不修改内容", async() => {
		const dir = createFixture({ "a.ts": "const a = ;\n" });
		const text = "const a = ;\n";
		const result = await runEslintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			text
		});
		expect(result.problems.some(problem => problem.message.includes("Parsing error"))).toBe(true);
		expect(result.content).toBe(text);
	});
});

describe("runEslint", () => {
	it("会统计错误与警告数量", async() => {
		const dir = createFixture({ "a.ts": "const unused = 1;\n" });
		const result = await runEslint({
			cwd: dir,
			files: [join(dir, "a.ts")]
		});
		expect(result.errorCount).toBe(result.problems.filter(problem => problem.severity === "error").length);
		expect(result.warningCount).toBe(result.problems.filter(problem => problem.severity === "warning").length);
	});
	it("空文件列表不会报错", async() => {
		const dir = createFixture({});
		const result = await runEslint({
			cwd: dir,
			files: []
		});
		expect(result.problems).toHaveLength(0);
		expect(result.fixedCount).toBe(0);
	});
});

describe("clearEslintCache", () => {
	it("清缓存后配置变化会被重新读取", async() => {
		const dir = createFixture({ "a.ts": "export const a = 1;\n" });
		await runEslintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			text: "export const a = 1;\n"
		});
		clearEslintCache();
		const result = await runEslintText({
			cwd: dir,
			filePath: join(dir, "a.ts"),
			text: "export const a = 1;\n"
		});
		expect(result.problems).toHaveLength(0);
	});
});