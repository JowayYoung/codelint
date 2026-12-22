import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { eslintConfig, runCodelint, runCodelintText } from "../src/index";

describe("@yangzw/codelint-api 对外门面", () => {
	it("转导出各校验器预设", () => {
		expect(eslintConfig.length).toBeGreaterThan(0);
	});
	it("runCodelint 能查出问题", async() => {
		const root = mkdtempSync(join(tmpdir(), "codelint-api-run-"));
		writeFileSync(join(root, "a.ts"), "const unused = 1;\n", "utf8");
		writeFileSync(join(root, "codelint.config.json"), "{\"eslint\":{\"enable\":true}}", "utf8");
		const result = await runCodelint({ cwd: root });
		expect(result.problems.some(problem => problem.rule === "@typescript-eslint/no-unused-vars")).toBe(true);
	});
	it("runCodelint 能修好文件", async() => {
		const root = mkdtempSync(join(tmpdir(), "codelint-api-fix-"));
		const file = join(root, "a.ts");
		writeFileSync(file, "const msg = 'demo'\n", "utf8");
		writeFileSync(join(root, "codelint.config.json"), "{\"eslint\":{\"enable\":true}}", "utf8");
		const result = await runCodelint({ cwd: root });
		expect(result.fixedCount).toBe(1);
	});
	it("runCodelintText 能修好内存里的文本", async() => {
		const root = mkdtempSync(join(tmpdir(), "codelint-api-text-"));
		const result = await runCodelintText({
			cwd: root,
			filePath: "a.ts",
			text: "const msg = 'demo'"
		});
		expect(result.fixed).toBe(true);
		expect(result.content).toContain("\"demo\"");
	});
	it("runCodelintText 只校验不修改时保留原文", async() => {
		const root = mkdtempSync(join(tmpdir(), "codelint-api-nofix-"));
		const result = await runCodelintText({
			cwd: root,
			filePath: "a.ts",
			fix: false,
			text: "const msg = 'demo'"
		});
		expect(result.content).toBe("const msg = 'demo'");
		expect(result.problems.length).toBeGreaterThan(0);
	});
});