import { cpSync, mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runLinters } from "@yangzw/codelint-api";
import { describe, expect, it } from "vitest";

const FIXTURES_DIR = join(import.meta.dirname, "fixtures");

const SAMPLE_FILES = [
	"sample.cjs",
	"sample.cts",
	"sample.css",
	"sample.graphql",
	"sample.html",
	"sample.js",
	"sample.json",
	"sample.jsonc",
	"sample.jsx",
	"sample.less",
	"sample.md",
	"sample.mjs",
	"sample.mts",
	"sample.scss",
	"sample.ts",
	"sample.tsx",
	"sample.txt",
	"sample.vue",
	"sample.yaml",
	"sample.yml"
];

function createSample(): string {
	const dir = mkdtempSync(join(tmpdir(), "codelint-samples-"));
	cpSync(FIXTURES_DIR, dir, { recursive: true });
	return dir;
}

describe("样例文件集", () => {
	it("覆盖各校验器认领的全部文件类型", () => {
		const files = readdirSync(FIXTURES_DIR);
		for (const name of SAMPLE_FILES) {
			expect(files).toContain(name);
		}
	});
	it("全流程校验没有任何问题", async() => {
		const dir = createSample();
		const reports = await runLinters({ cwd: dir });
		const problems = reports.flatMap(report => report.result.problems.map(problem => `${report.name}: ${problem.filePath}: ${problem.message}`));
		expect(problems).toEqual([]);
	});
	it("样例文件已经是最终形态，不会被再次改动", async() => {
		const dir = createSample();
		await runLinters({ cwd: dir });
		const reports = await runLinters({ cwd: dir });
		const fixedCount = reports.reduce((total, report) => total + report.result.fixedCount, 0);
		expect(fixedCount).toBe(0);
	});
});