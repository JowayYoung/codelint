import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { ConfigService } from "../src/config";

function createProject(): string {
	return mkdtempSync(join(tmpdir(), "codelint-vscode-"));
}

describe("ConfigService", () => {
	it("没有配置文件时用默认配置", async() => {
		const service = new ConfigService(createProject());
		const config = await service.getConfig();
		expect(config.eslint.enable).toBe(true);
		expect(config.prettier.enable).toBe(true);
	});
	it("读取项目里的配置文件", async() => {
		const root = createProject();
		writeFileSync(join(root, "codelint.config.json"), "{\"eslint\":{\"enable\":false}}", "utf8");
		const service = new ConfigService(root);
		const config = await service.getConfig();
		expect(config.eslint.enable).toBe(false);
		expect(config.stylelint.enable).toBe(false);
	});
	it("配置里写了段落就启用", async() => {
		const root = createProject();
		writeFileSync(join(root, "codelint.config.json"), "{\"eslint\":{\"enable\":true},\"stylelint\":{\"enable\":true}}", "utf8");
		const service = new ConfigService(root);
		const config = await service.getConfig();
		expect(config.eslint.enable).toBe(true);
		expect(config.stylelint.enable).toBe(true);
	});
	it("重复读取时走缓存", async() => {
		const root = createProject();
		writeFileSync(join(root, "codelint.config.json"), "{\"eslint\":{\"enable\":true}}", "utf8");
		const service = new ConfigService(root);
		const first = await service.getConfig();
		const second = await service.getConfig();
		expect(second).toBe(first);
	});
	it("配置文件变更后重新读取", async() => {
		const root = createProject();
		const file = join(root, "codelint.config.json");
		writeFileSync(file, "{\"eslint\":{\"enable\":false}}", "utf8");
		const service = new ConfigService(root);
		expect((await service.getConfig()).eslint.enable).toBe(false);
		await new Promise(resolve => {
			setTimeout(resolve, 20);
		});
		writeFileSync(file, "{\"eslint\":{\"enable\":true}}", "utf8");
		expect((await service.getConfig()).eslint.enable).toBe(true);
	});
});