import { describe, expect, it } from "vitest";

import { createProgram } from "../src/program";

const LINTERS = ["eslint", "htmllint", "jsonlint", "markdownlint", "prettier", "stylelint", "yamllint"];

describe("命令行程序", () => {
	it("提供全部子命令", () => {
		const names = createProgram("1.0.0").commands.map(command => command.name());
		expect(names).toContain("lint");
		expect(names).toContain("init");
		for (const linter of LINTERS) {
			expect(names).toContain(linter);
		}
	});
	it("提供常用选项", () => {
		const flags = createProgram("1.0.0").options.map(option => option.flags);
		expect(flags).toContain("-c, --config <file>");
		expect(flags).toContain("-p, --plain");
		expect(flags).toContain("-q, --quiet");
		expect(flags).toContain("-r, --root <dir>");
	});
	it("版本号取自传入值", () => {
		expect(createProgram("9.9.9").version()).toContain("9.9.9");
	});
	it("init 有 i 的别名", () => {
		const init = createProgram("1.0.0").commands.find(command => command.name() === "init");
		expect(init?.aliases()).toContain("i");
	});
});