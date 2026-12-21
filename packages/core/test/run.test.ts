import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

import { runCodelint, runLinters } from "../src/libs";

interface Fixture {
	dir: string
	file: (name: string) => string
}

function createFixture(files: Record<string, string> = {}): Fixture {
	const dir = mkdtempSync(join(tmpdir(), "codelint-run-"));
	for (const [name, content] of Object.entries(files)) {
		const path = join(dir, name);
		mkdirSync(dirname(path), { recursive: true });
		writeFileSync(path, content, "utf8");
	}
	return {
		dir,
		file: (name: string) => join(dir, name)
	};
}

const ALL_ENABLED = {
	eslint: { enable: true },
	htmllint: { enable: true },
	jsonlint: { enable: true },
	markdownlint: { enable: true },
	prettier: { enable: true },
	stylelint: { enable: true },
	yamllint: { enable: true }
};

describe("runLinters", () => {
	it("没有配置文件时会报错", async() => {
		const { dir } = createFixture();
		await expect(runLinters({ cwd: dir })).rejects.toThrow(/未找到配置文件/);
	});
	it("找不到配置文件时 runCodelint 也会报错", async() => {
		const { dir } = createFixture();
		await expect(runCodelint({ cwd: dir })).rejects.toThrow(/未找到配置文件/);
	});
	it("会逐级向上查找配置文件", async() => {
		const { dir } = createFixture({
			"codelint.config.json": JSON.stringify(ALL_ENABLED),
			"packages/app/a.ts": "const a = 1;\n"
		});
		const reports = await runLinters({ cwd: join(dir, "packages/app") });
		expect(reports.map(report => report.name)).toContain("eslint");
	});
	it("可以指定配置文件路径", async() => {
		const { dir } = createFixture({
			"custom.json": JSON.stringify({ eslint: { enable: true } })
		});
		const reports = await runLinters({ configPath: join(dir, "custom.json"), cwd: dir });
		expect(reports.map(report => report.name)).toEqual(["eslint", "format"]);
	});
	it("配置里关闭的校验器不会运行", async() => {
		const { dir } = createFixture({
			"a.css": ".a {\n  color: #FFFFFF;\n}\n",
			"codelint.config.json": JSON.stringify({ eslint: { enable: true } })
		});
		const reports = await runLinters({ cwd: dir });
		expect(reports.map(report => report.name)).toEqual(["eslint", "format"]);
	});
	it("指定校验器时只运行该校验器且不跑格式兜底", async() => {
		const { dir } = createFixture({
			"a.css": ".a {\n  color: #FFFFFF;\n}\n",
			"codelint.config.json": JSON.stringify(ALL_ENABLED)
		});
		const reports = await runLinters({ cwd: dir, linters: ["stylelint"] });
		expect(reports.map(report => report.name)).toEqual(["stylelint"]);
	});
	it("指定校验器时会忽略配置里的禁用开关", async() => {
		const { dir } = createFixture({
			"codelint.config.json": JSON.stringify({ eslint: { enable: false } })
		});
		const reports = await runLinters({ cwd: dir, linters: ["eslint"] });
		expect(reports.map(report => report.name)).toEqual(["eslint"]);
	});
	it("只校验指定的目标文件", async() => {
		const { dir, file } = createFixture({
			"a.ts": "export const a = 1;\n",
			"b.ts": "debugger;\n",
			"codelint.config.json": JSON.stringify(ALL_ENABLED)
		});
		const reports = await runLinters({ cwd: dir, files: [file("a.ts")] });
		const eslint = reports.find(report => report.name === "eslint");
		expect(eslint?.result.problems).toHaveLength(0);
	});
	it("目标路径不存在时会报错", async() => {
		const { dir } = createFixture({
			"codelint.config.json": JSON.stringify(ALL_ENABLED)
		});
		await expect(runLinters({ cwd: dir, files: ["missing.ts"] })).rejects.toThrow(/路径不存在/);
	});
	it("自定义忽略规则会生效", async() => {
		const { dir } = createFixture({
			"b.ts": "debugger;\n",
			"codelint.config.json": JSON.stringify({ ...ALL_ENABLED, eslint: { enable: true, ignores: ["skip/**"] } }),
			"skip/a.ts": "debugger;\n"
		});
		const reports = await runLinters({ cwd: dir });
		const eslint = reports.find(report => report.name === "eslint");
		expect(eslint?.result.problems).toHaveLength(1);
		expect(eslint?.result.problems[0].filePath).toContain("b.ts");
	});
	it("每个校验器都会拿到一份报告", async() => {
		const { dir } = createFixture({
			"codelint.config.json": JSON.stringify(ALL_ENABLED)
		});
		const reports = await runLinters({ cwd: dir });
		expect(reports.map(report => report.name)).toEqual([
			"eslint",
			"stylelint",
			"markdownlint",
			"jsonlint",
			"yamllint",
			"htmllint",
			"prettier",
			"format"
		]);
	});
	it("没有命中文件时该校验器报告空结果", async() => {
		const { dir } = createFixture({
			"a.txt": "hello\n",
			"codelint.config.json": JSON.stringify(ALL_ENABLED)
		});
		const reports = await runLinters({ cwd: dir });
		const eslint = reports.find(report => report.name === "eslint");
		expect(eslint?.result.problems).toHaveLength(0);
		expect(eslint?.result.fixedCount).toBe(0);
	});
	it("锁文件不会被任何校验器处理", async() => {
		const { dir, file } = createFixture({
			"codelint.config.json": JSON.stringify(ALL_ENABLED),
			"pnpm-lock.yaml": "lockfileVersion: '9.0'   \n"
		});
		await runLinters({ cwd: dir });
		expect(readFileSync(file("pnpm-lock.yaml"), "utf8")).toBe("lockfileVersion: '9.0'   \n");
	});
});

describe("runCodelint", () => {
	it("会汇总所有校验器的问题", async() => {
		const { dir } = createFixture({
			"a.ts": "debugger;\n",
			"codelint.config.json": JSON.stringify(ALL_ENABLED)
		});
		const result = await runCodelint({ cwd: dir });
		expect(result.errorCount).toBeGreaterThan(0);
		expect(result.problems.length).toBe(result.errorCount + result.warningCount);
	});
	it("会汇总自动修复的数量", async() => {
		const { dir, file } = createFixture({
			"a.css": ".a {\n  color: #FFFFFF;\n}\n",
			"codelint.config.json": JSON.stringify(ALL_ENABLED)
		});
		const result = await runCodelint({ cwd: dir });
		expect(result.fixedCount).toBeGreaterThan(0);
		expect(readFileSync(file("a.css"), "utf8")).toBe(".a {\n\tcolor: #fff;\n}");
	});
	it("干净的项目不会报出问题", async() => {
		const { dir } = createFixture({
			"a.json": "{\n\t\"name\": \"demo\"\n}",
			"codelint.config.json": JSON.stringify(ALL_ENABLED)
		});
		const result = await runCodelint({ cwd: dir });
		expect(result.problems).toHaveLength(0);
		expect(result.errorCount).toBe(0);
		expect(result.warningCount).toBe(0);
	});
	it("警告与错误会分开统计", async() => {
		const { dir } = createFixture({
			"a.tsx": [
				"export function A(): null {",
				"\tconst [x, setX] = useState(0);",
				"\tuseEffect(() => {",
				"\t\tconsole.log(x);",
				"\t}, []);",
				"\treturn null;",
				"}"
			].join("\n"),
			"codelint.config.json": JSON.stringify(ALL_ENABLED)
		});
		const result = await runCodelint({ cwd: dir });
		expect(result.warningCount).toBeGreaterThan(0);
		expect(result.errorCount).toBeGreaterThan(0);
		expect(result.problems.some(problem => problem.severity === "warning")).toBe(true);
		expect(result.problems.some(problem => problem.severity === "error")).toBe(true);
	});
});