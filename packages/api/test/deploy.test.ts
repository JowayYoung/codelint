import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CONFIG_NAMES } from "@yangzw/codelint-config/names";
import { describe, expect, it } from "vitest";

import { deployConfig, detectFormat, findProjectRoot, resolveTypeSource } from "../src/deploy";
import { renderTemplate, FILE_NAMES } from "../src/templates";

const LINTERS = ["eslint", "htmllint", "jsonlint", "markdownlint", "prettier", "stylelint", "yamllint"];

function createProject(files: Record<string, string> = {}): string {
	const root = mkdtempSync(join(tmpdir(), "codelint-api-"));
	for (const [name, content] of Object.entries(files)) {
		const path = join(root, name);
		mkdirSync(join(path, ".."), { recursive: true });
		writeFileSync(path, content, "utf8");
	}
	return root;
}

function restoreInitCwd(previous: string | undefined): void {
	if (previous === undefined) {
		delete process.env.INIT_CWD;
		return;
	}
	process.env.INIT_CWD = previous;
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
		const root = createProject();
		expect(detectFormat(root)).toBe("yaml");
	});
	it("package.json 解析失败时退回 json", () => {
		const root = createProject({ "package.json": "{ 坏掉的 json" });
		expect(detectFormat(root)).toBe("json");
	});
});

describe("findProjectRoot", () => {
	it("优先用 INIT_CWD", () => {
		const root = createProject({ "package.json": "{}" });
		const previous = process.env.INIT_CWD;
		process.env.INIT_CWD = root;
		try {
			expect(findProjectRoot()).toBe(root);
		} finally {
			restoreInitCwd(previous);
		}
	});
	it("INIT_CWD 没有 package.json 时回退到当前目录", () => {
		const previous = process.env.INIT_CWD;
		process.env.INIT_CWD = tmpdir();
		try {
			expect(findProjectRoot()).toBe(process.cwd());
		} finally {
			restoreInitCwd(previous);
		}
	});
});

describe("resolveTypeSource", () => {
	it("优先识别 @yangzw/codelint-cli", () => {
		const root = createProject({
			"node_modules/@yangzw/codelint-api/package.json": "{}",
			"node_modules/@yangzw/codelint-cli/package.json": "{}"
		});
		expect(resolveTypeSource(root)).toBe("@yangzw/codelint-cli");
	});
	it("只有 api 时识别 @yangzw/codelint-api", () => {
		const root = createProject({ "node_modules/@yangzw/codelint-api/package.json": "{}" });
		expect(resolveTypeSource(root)).toBe("@yangzw/codelint-api");
	});
	it("都没装时返回 null", () => {
		const root = createProject();
		expect(resolveTypeSource(root)).toBeNull();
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
	it("生成的文件带可解析的类型导入", () => {
		const root = createProject({
			"node_modules/@yangzw/codelint-cli/package.json": "{}",
			"package.json": "{}",
			"tsconfig.json": "{}"
		});
		const result = deployConfig({ root });
		const content = readFileSync(result.path, "utf8");
		expect(content).toContain("import type { CodelintConfig } from \"@yangzw/codelint-cli\";");
		expect(content).toContain("satisfies CodelintConfig;");
	});
	it("没有装任何包时不生成类型导入", () => {
		const root = createProject({ "package.json": "{}", "tsconfig.json": "{}" });
		const result = deployConfig({ root });
		const content = readFileSync(result.path, "utf8");
		expect(content).not.toContain("import type");
		expect(content).not.toContain("satisfies");
	});
	it("已有配置时不覆盖", () => {
		const root = createProject({ "codelint.config.json": "{}", "package.json": "{}" });
		const result = deployConfig({ root });
		expect(result.created).toBe(false);
		expect(result.format).toBe("json");
		expect(result.path).toBe(join(root, "codelint.config.json"));
	});
	it("force 时覆盖已有配置", () => {
		const root = createProject({
			"codelint.config.json": "{}",
			"package.json": "{}",
			"tsconfig.json": "{}"
		});
		const result = deployConfig({ force: true, root });
		expect(result.created).toBe(true);
		expect(result.path).toBe(join(root, "codelint.config.ts"));
	});
	it("识别已存在的 yaml 配置", () => {
		const root = createProject({ "codelint.config.yaml": "eslint: {}\n", "package.json": "{}" });
		const result = deployConfig({ root });
		expect(result.created).toBe(false);
		expect(result.format).toBe("yaml");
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
	it("TypeScript 模板按类型来源生成导入", () => {
		expect(renderTemplate("ts", "@yangzw/codelint-api")).toContain("import type { CodelintConfig } from \"@yangzw/codelint-api\";");
		expect(renderTemplate("ts", "@yangzw/codelint-cli")).toContain("import type { CodelintConfig } from \"@yangzw/codelint-cli\";");
	});
	it("非 TypeScript 模板不带类型导入", () => {
		for (const format of ["json", "js", "yaml"] as const) {
			expect(renderTemplate(format, "@yangzw/codelint-cli")).not.toContain("import type");
		}
	});
	it("YAML 模板用两空格缩进", () => {
		expect(renderTemplate("yaml")).toContain("eslint:\n  enable: true\n  ignores: []");
	});
});

describe("配置文件名", () => {
	it("生成的文件名与识别的文件名一致", () => {
		expect([...Object.values(FILE_NAMES)].sort()).toEqual([...CONFIG_NAMES].sort());
	});
});