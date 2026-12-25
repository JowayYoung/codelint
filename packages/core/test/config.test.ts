import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LINTER_NAMES } from "@yangzw/codelint-config/names";
import { describe, expect, it } from "vitest";

import type { CodelintConfig, CodelintLinterConfig } from "../src/base";
import { getLinterIgnores, getLinterNamesForFile, isLinterFile, isLockFile, isPrettierFile } from "../src/base";
import { defaultCodelintConfig, findConfigFile, loadCodelintConfig, loadProjectConfig, resolveCodelintConfig } from "../src/utils";

describe("resolveCodelintConfig", () => {
	it("段落缺失时该工具禁用", () => {
		const resolved = resolveCodelintConfig({});
		expect(resolved.eslint.enable).toBe(false);
		expect(resolved.htmllint.enable).toBe(false);
		expect(resolved.jsonlint.enable).toBe(false);
		expect(resolved.markdownlint.enable).toBe(false);
		expect(resolved.prettier.enable).toBe(false);
		expect(resolved.stylelint.enable).toBe(false);
		expect(resolved.yamllint.enable).toBe(false);
	});
	it("段落存在时默认启用", () => {
		const resolved = resolveCodelintConfig({ jsonlint: {} });
		expect(resolved.jsonlint.enable).toBe(true);
		expect(resolved.jsonlint.ignores).toEqual([]);
	});
	it("enable 为 false 时禁用", () => {
		const resolved = resolveCodelintConfig({ eslint: { enable: false } });
		expect(resolved.eslint.enable).toBe(false);
	});
	it("保留用户配置的忽略规则", () => {
		const resolved = resolveCodelintConfig({ stylelint: { ignores: ["**/legacy/**"] } });
		expect(resolved.stylelint.enable).toBe(true);
		expect(resolved.stylelint.ignores).toEqual(["**/legacy/**"]);
	});
	it("遇到未知配置项会给出提示", () => {
		const warnings: string[] = [];
		const original = console.warn;
		console.warn = (message: string) => {
			warnings.push(message);
		};
		try {
			const config: CodelintConfig & Record<string, unknown> = { eslint: { enable: true }, unknown: { enable: true } };
			resolveCodelintConfig(config);
		} finally {
			console.warn = original;
		}
		expect(warnings).toHaveLength(1);
		expect(warnings[0]).toContain("unknown");
	});
	it("ignores 不是数组时退回空数组", () => {
		const eslint: CodelintLinterConfig = {};
		Reflect.set(eslint, "ignores", "not-an-array");
		const resolved = resolveCodelintConfig({ eslint });
		expect(resolved.eslint.ignores).toEqual([]);
	});
});

describe("defaultCodelintConfig", () => {
	it("默认开启全部校验器", () => {
		const resolved = defaultCodelintConfig();
		for (const name of LINTER_NAMES) {
			expect(resolved[name].enable).toBe(true);
			expect(resolved[name].ignores).toEqual([]);
		}
	});
});

describe("loadProjectConfig", () => {
	it("找不到配置文件时使用默认配置", async() => {
		const resolved = await loadProjectConfig("/");
		expect(resolved.eslint.enable).toBe(true);
	});
	it("会读取项目里的配置文件", async() => {
		const dir = mkdtempSync(join(tmpdir(), "codelint-project-"));
		writeFileSync(join(dir, "codelint.config.json"), "{\"eslint\":{\"enable\":false}}", "utf8");
		const resolved = await loadProjectConfig(dir);
		expect(resolved.eslint.enable).toBe(false);
		expect(resolved.stylelint.enable).toBe(false);
	});
});

describe("findConfigFile", () => {
	it("找不到配置文件时返回 null", () => {
		expect(findConfigFile("/")).toBeNull();
	});
	it("能识别 YAML 配置文件", () => {
		const root = mkdtempSync(join(tmpdir(), "codelint-config-"));
		const file = join(root, "codelint.config.yaml");
		writeFileSync(file, "eslint:\n  enable: true\n", "utf8");
		expect(findConfigFile(root)).toBe(file);
	});
	it("多种配置并存时取优先级最高的一个", () => {
		const root = mkdtempSync(join(tmpdir(), "codelint-config-"));
		for (const name of ["codelint.config.yaml", "codelint.config.json", "codelint.config.js", "codelint.config.ts"]) {
			writeFileSync(join(root, name), "", "utf8");
		}
		expect(findConfigFile(root)).toBe(join(root, "codelint.config.ts"));
	});
	it("JSON 优先于 YAML", () => {
		const root = mkdtempSync(join(tmpdir(), "codelint-config-"));
		for (const name of ["codelint.config.yaml", "codelint.config.json"]) {
			writeFileSync(join(root, name), "", "utf8");
		}
		expect(findConfigFile(root)).toBe(join(root, "codelint.config.json"));
	});
	it("只认四种标准文件名", () => {
		const root = mkdtempSync(join(tmpdir(), "codelint-config-"));
		writeFileSync(join(root, "codelint.config.mts"), "", "utf8");
		expect(findConfigFile(root)).toBeNull();
	});
});

describe("loadCodelintConfig", () => {
	it("能加载 YAML 配置", async() => {
		const root = mkdtempSync(join(tmpdir(), "codelint-config-"));
		const file = join(root, "codelint.config.yaml");
		writeFileSync(file, "eslint:\n  enable: true\n  ignores:\n    - \"**/legacy/**\"\n", "utf8");
		const config = await loadCodelintConfig(file);
		expect(config.eslint?.enable).toBe(true);
		expect(config.eslint?.ignores).toEqual(["**/legacy/**"]);
	});
	it("能加载 JSON 配置", async() => {
		const root = mkdtempSync(join(tmpdir(), "codelint-config-"));
		const file = join(root, "codelint.config.json");
		writeFileSync(file, "{\"stylelint\":{\"enable\":false}}", "utf8");
		const config = await loadCodelintConfig(file);
		expect(config.stylelint?.enable).toBe(false);
	});
	it("能加载 TypeScript 配置", async() => {
		const root = mkdtempSync(join(tmpdir(), "codelint-config-"));
		const file = join(root, "codelint.config.ts");
		writeFileSync(file, "export default { jsonlint: { enable: true } };\n", "utf8");
		const config = await loadCodelintConfig(file);
		expect(config.jsonlint?.enable).toBe(true);
	});
	it("不支持的格式直接报错", async() => {
		const root = mkdtempSync(join(tmpdir(), "codelint-config-"));
		const file = join(root, "codelint.config.yml");
		writeFileSync(file, "eslint:\n  enable: true\n", "utf8");
		await expect(loadCodelintConfig(file)).rejects.toThrow(/不支持的配置文件格式/);
	});
});

describe("getLinterIgnores", () => {
	it("内置忽略规则始终生效", () => {
		const ignores = getLinterIgnores("eslint", ["**/legacy/**"]);
		expect(ignores).toContain("node_modules");
		expect(ignores).toContain("dist");
		expect(ignores).toContain("**/legacy/**");
	});
	it("package.json 不再被 jsonlint 排除", () => {
		expect(getLinterIgnores("jsonlint")).not.toContain("package.json");
	});
	it("锁文件对所有校验器统一排除", () => {
		for (const linter of ["eslint", "htmllint", "jsonlint", "markdownlint", "prettier", "stylelint", "yamllint"] as const) {
			const ignores = getLinterIgnores(linter);
			expect(ignores).toContain("*.lock");
			expect(ignores).toContain("package-lock.json");
			expect(ignores).toContain("pnpm-lock.yaml");
		}
	});
});

describe("isLockFile", () => {
	it("识别各类锁文件", () => {
		const files = [
			"/a/package-lock.json",
			"/a/pnpm-lock.yaml",
			"/a/yarn.lock",
			"/a/Cargo.lock",
			"/a/Gemfile.lock",
			"/a/composer.lock",
			"/a/poetry.lock",
			"/a/uv.lock",
			"/a/Podfile.lock",
			"/a/Package.resolved",
			"/a/go.sum",
			"/a/go.work.sum",
			"/a/gradle.lockfile",
			"/a/.terraform.lock.hcl",
			"/a/packages.lock.json",
			"/a/Manifest.toml",
			"/a/conda-lock.yml",
			"/a/dune.lock/foo.toml",
			"/a/.opam/x.opam.locked",
			"/a/npm-shrinkwrap.json"
		];
		for (const file of files) {
			expect(isLockFile(file)).toBe(true);
		}
	});
	it("普通文件不会被当成锁文件", () => {
		expect(isLockFile("/a/package.json")).toBe(false);
		expect(isLockFile("/a/go.mod")).toBe(false);
		expect(isLockFile("/a/index.ts")).toBe(false);
	});
});

describe("isLinterFile", () => {
	it("按扩展名判断文件归属", () => {
		expect(isLinterFile("jsonlint", "/a/b.json")).toBe(true);
		expect(isLinterFile("jsonlint", "/a/b.jsonc")).toBe(true);
		expect(isLinterFile("jsonlint", "/a/b.ts")).toBe(false);
		expect(isLinterFile("yamllint", "/a/b.yml")).toBe(true);
		expect(isLinterFile("markdownlint", "/a/b.md")).toBe(true);
		expect(isLinterFile("htmllint", "/a/b.html")).toBe(true);
		expect(isLinterFile("stylelint", "/a/b.scss")).toBe(true);
		expect(isLinterFile("stylelint", "/a/b.sass")).toBe(false);
		expect(isLinterFile("eslint", "/a/b.vue")).toBe(true);
	});
	it("prettier 只接管未被其他校验器覆盖的文件", () => {
		expect(isLinterFile("prettier", "/a/b.json5")).toBe(true);
		expect(isLinterFile("prettier", "/a/b.graphql")).toBe(true);
		expect(isLinterFile("prettier", "/a/b.ts")).toBe(false);
		expect(isLinterFile("prettier", "/a/b.html")).toBe(false);
		expect(isLinterFile("prettier", "/a/b.json")).toBe(false);
	});
	it("prettier 能识别大小写混合的内置文件名", () => {
		expect(isPrettierFile("/a/README")).toBe(true);
		expect(isPrettierFile("/a/CITATION.cff")).toBe(true);
		expect(isPrettierFile("/a/.prettierrc")).toBe(true);
	});
	it("prettier 会接管 mdx 文件", () => {
		expect(isPrettierFile("/a/b.mdx")).toBe(true);
		expect(isPrettierFile("/a/b.md")).toBe(false);
	});
	it("扩展名大小写不影响文件归属", () => {
		expect(isLinterFile("eslint", "/a/b.TS")).toBe(true);
		expect(isLinterFile("jsonlint", "/a/b.JSON")).toBe(true);
		expect(isLinterFile("yamllint", "/a/b.YML")).toBe(true);
		expect(isLinterFile("markdownlint", "/a/b.MD")).toBe(true);
		expect(isLinterFile("htmllint", "/a/b.HTML")).toBe(true);
		expect(isLinterFile("stylelint", "/a/b.CSS")).toBe(true);
		expect(getLinterNamesForFile("/a/b.JSON")).toEqual(["jsonlint"]);
	});
});

describe("getLinterNamesForFile", () => {
	it("按执行顺序返回文件归属的校验器", () => {
		expect(getLinterNamesForFile("/a/b.html")).toEqual(["eslint", "stylelint", "htmllint"]);
		expect(getLinterNamesForFile("/a/b.vue")).toEqual(["eslint", "stylelint"]);
		expect(getLinterNamesForFile("/a/b.ts")).toEqual(["eslint"]);
		expect(getLinterNamesForFile("/a/b.scss")).toEqual(["stylelint"]);
		expect(getLinterNamesForFile("/a/b.json")).toEqual(["jsonlint"]);
		expect(getLinterNamesForFile("/a/b.md")).toEqual(["markdownlint"]);
		expect(getLinterNamesForFile("/a/b.yml")).toEqual(["yamllint"]);
		expect(getLinterNamesForFile("/a/b.json5")).toEqual(["prettier"]);
		expect(getLinterNamesForFile("/a/b.mdx")).toEqual(["prettier"]);
	});
});