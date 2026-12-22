import { execFile } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "..", "script", "postinstall.mjs");

interface RunResult {
	code: number
	stderr: string
	stdout: string
}

async function runScript(script: string, env: NodeJS.ProcessEnv = {}): Promise<RunResult> {
	try {
		const { stderr, stdout } = await execFileAsync(process.execPath, [script], { env: { ...process.env, ...env } });
		return { code: 0, stderr, stdout };
	} catch(error) {
		const failure = error as { code?: number; stderr?: string; stdout?: string };
		return {
			code: failure.code ?? 1,
			stderr: failure.stderr ?? "",
			stdout: failure.stdout ?? ""
		};
	}
}

function createLayout(deploy: string | null, root: string = mkdtempSync(join(tmpdir(), "codelint-postinstall-"))): string {
	mkdirSync(join(root, "script"), { recursive: true });
	copyFileSync(SCRIPT, join(root, "script", "postinstall.mjs"));
	if (deploy !== null) {
		mkdirSync(join(root, "dist"), { recursive: true });
		writeFileSync(join(root, "dist", "deploy.js"), deploy, "utf8");
	}
	return root;
}

describe("安装后自动生成配置", () => {
	it("缺少构建产物时静默跳过", async() => {
		const dir = createLayout(null);
		const result = await runScript(join(dir, "script", "postinstall.mjs"));
		expect(result.code).toBe(0);
		expect(result.stdout.trim()).toBe("");
	});
	it("位于 node_modules 内也能执行", async() => {
		const root = join(mkdtempSync(join(tmpdir(), "codelint-postinstall-")), "node_modules", "@yangzw", "codelint-api");
		const dir = createLayout([
			"export const deployConfig = () => ({",
			"\tcreated: true,",
			"\tformat: \"json\",",
			"\tpath: \"/tmp/codelint.config.json\"",
			"});"
		].join("\n"), root);
		const result = await runScript(join(dir, "script", "postinstall.mjs"));
		expect(result.code).toBe(0);
		expect(result.stderr).toBe("");
		expect(result.stdout).toContain("已生成配置文件");
	});
	it("生成成功时会输出提示", async() => {
		const dir = createLayout([
			"export const deployConfig = () => ({",
			"\tcreated: true,",
			"\tformat: \"json\",",
			"\tpath: \"/tmp/codelint.config.json\"",
			"});"
		].join("\n"));
		const result = await runScript(join(dir, "script", "postinstall.mjs"));
		expect(result.code).toBe(0);
		expect(result.stdout).toContain("已生成配置文件");
	});
	it("配置已存在时会提示未覆盖", async() => {
		const dir = createLayout([
			"export const deployConfig = () => ({",
			"\tcreated: false,",
			"\tformat: \"json\",",
			"\tpath: \"/tmp/codelint.config.json\"",
			"});"
		].join("\n"));
		const result = await runScript(join(dir, "script", "postinstall.mjs"));
		expect(result.code).toBe(0);
		expect(result.stdout).toContain("未覆盖");
	});
	it("生成失败时不会中断安装", async() => {
		const dir = createLayout("throw new Error(\"炸了\");");
		const result = await runScript(join(dir, "script", "postinstall.mjs"));
		expect(result.code).toBe(0);
		expect(result.stderr).toContain("生成配置文件失败");
	});
	it("会按 INIT_CWD 定位项目根目录", async() => {
		const project = mkdtempSync(join(tmpdir(), "codelint-project-"));
		writeFileSync(join(project, "package.json"), "{\"name\":\"demo\",\"type\":\"module\"}", "utf8");
		const dir = createLayout([
			"import { writeFileSync } from \"node:fs\";",
			"export const deployConfig = () => {",
			"\twriteFileSync(process.env.INIT_CWD + \"/codelint.config.js\", \"export default {};\", \"utf8\");",
			"\treturn {",
			"\t\tcreated: true,",
			"\t\tformat: \"js\",",
			"\t\tpath: process.env.INIT_CWD + \"/codelint.config.js\"",
			"\t};",
			"};"
		].join("\n"));
		const result = await runScript(join(dir, "script", "postinstall.mjs"), { INIT_CWD: project });
		expect(result.code).toBe(0);
		expect(readFileSync(join(project, "codelint.config.js"), "utf8")).toBe("export default {};");
	});
});