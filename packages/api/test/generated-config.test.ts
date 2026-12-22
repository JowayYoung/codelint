import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadCodelintConfig, resolveCodelintConfig } from "@yangzw/codelint-core";
import { describe, expect, it } from "vitest";

import { deployConfig } from "../src/deploy";

function createProject(): string {
	return mkdtempSync(join(tmpdir(), "codelint-generated-"));
}

describe("生成的配置文件可以直接被读取", () => {
	it("TypeScript 模板能直接被加载", async() => {
		const root = createProject();
		writeFileSync(join(root, "tsconfig.json"), "{}", "utf8");
		const result = deployConfig({ root });
		expect(result.format).toBe("ts");
		const loaded = await loadCodelintConfig(result.path);
		const resolved = resolveCodelintConfig(loaded);
		expect(resolved.eslint.enable).toBe(true);
		expect(resolved.prettier.enable).toBe(true);
	});
	it("JSON 模板能直接被读取", async() => {
		const root = createProject();
		writeFileSync(join(root, "package.json"), "{\"name\":\"demo\"}", "utf8");
		const result = deployConfig({ root });
		expect(result.format).toBe("json");
		const loaded = await loadCodelintConfig(result.path);
		const resolved = resolveCodelintConfig(loaded);
		expect(resolved.eslint.enable).toBe(true);
		expect(resolved.yamllint.enable).toBe(true);
	});
	it("YAML 模板能直接被读取", async() => {
		const root = createProject();
		const result = deployConfig({ root });
		expect(result.format).toBe("yaml");
		const loaded = await loadCodelintConfig(result.path);
		const resolved = resolveCodelintConfig(loaded);
		expect(resolved.stylelint.enable).toBe(true);
	});
	it("JavaScript 模板能直接被读取", async() => {
		const root = createProject();
		writeFileSync(join(root, "package.json"), "{\"name\":\"demo\",\"type\":\"module\"}", "utf8");
		const result = deployConfig({ root });
		expect(result.format).toBe("js");
		const loaded = await loadCodelintConfig(result.path);
		const resolved = resolveCodelintConfig(loaded);
		expect(resolved.jsonlint.enable).toBe(true);
	});
	it("带类型导入的 TypeScript 配置能加载", async() => {
		const root = createProject();
		const path = join(root, "codelint.config.ts");
		writeFileSync(path, [
			"import type { CodelintConfig } from \"@yangzw/codelint-api\";",
			"",
			"export default {",
			"\teslint: {",
			"\t\tenable: true,",
			"\t\tignores: []",
			"\t},",
			"\tjsonlint: {",
			"\t\tenable: false,",
			"\t\tignores: []",
			"\t}",
			"} satisfies CodelintConfig;"
		].join("\n"), "utf8");
		const loaded = await loadCodelintConfig(path);
		const resolved = resolveCodelintConfig(loaded);
		expect(resolved.eslint.enable).toBe(true);
		expect(resolved.jsonlint.enable).toBe(false);
	});
	it("配置文件语法错误时能报错", async() => {
		const root = createProject();
		const path = join(root, "codelint.config.ts");
		writeFileSync(path, "export default {", "utf8");
		await expect(loadCodelintConfig(path)).rejects.toThrow();
	});
});