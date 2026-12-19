import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { deployConfig, detectFormat } from "../src/deploy";
import { renderTemplate } from "../src/templates";

const LINTERS = ["eslint", "htmllint", "jsonlint", "markdownlint", "prettier", "stylelint", "yamllint"];

function createProject(files: Record<string, string>): string {
	const root = mkdtempSync(join(tmpdir(), "codelint-api-"));
	for (const [name, content] of Object.entries(files)) {
		writeFileSync(join(root, name), content, "utf8");
	}
	return root;
}

describe("detectFormat", () => {
	it("有 tsconfig 时选 ts", () => {
		const root = createProject({ "package.json": "{}", "tsconfig.json": "{}" });
		expect(detectFormat(root)).toBe("ts");
	});
	it("ESM 项目选 js", () => {
		const root = createProject({ "package.json": "{\"type\":\"module\"}" });
		expect(detectFormat(root)).toBe("js");
	});
	it("CommonJS 项目选 json", () => {
		const root = createProject({ "package.json": "{}" });
		expect(detectFormat(root)).toBe("json");
	});
	it("没有 package.json 时选 yaml", () => {
		const root = createProject({});
		expect(detectFormat(root)).toBe("yaml");
	});
});

describe("deployConfig", () => {
	it("按项目类型生成配置文件", () => {
		const root = createProject({ "package.json": "{}", "tsconfig.json": "{}" });
		const result = deployConfig({ root });
		expect(result.created).toBe(true);
		expect(result.format).toBe("ts");
		expect(result.path).toBe(join(root, "codelint.config.ts"));
		expect(readFileSync(result.path, "utf8")).toBe(renderTemplate("ts"));
	});
	it("已有配置时不覆盖", () => {
		const root = createProject({ "codelint.config.json": "{}", "package.json": "{}" });
		const result = deployConfig({ root });
		expect(result.created).toBe(false);
		expect(result.format).toBe("json");
		expect(result.path).toBe(join(root, "codelint.config.json"));
	});
	it("force 时覆盖已有配置", () => {
		const root = createProject({ "codelint.config.json": "{}", "package.json": "{}", "tsconfig.json": "{}" });
		const result = deployConfig({ force: true, root });
		expect(result.created).toBe(true);
		expect(result.path).toBe(join(root, "codelint.config.ts"));
	});
});

describe("renderTemplate", () => {
	it("四种格式都覆盖七个校验器", () => {
		for (const format of ["json", "js", "ts", "yaml"] as const) {
			const content = renderTemplate(format);
			for (const name of LINTERS) {
				expect(content).toContain(name);
			}
			expect(content).toContain("enable");
			expect(content).toContain("ignores");
		}
	});
	it("TypeScript 模板引用 @codelint/api 的类型", () => {
		expect(renderTemplate("ts")).toContain("import type { CodelintConfig } from \"@codelint/api\";");
	});
});