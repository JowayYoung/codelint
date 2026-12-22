import { describe, expect, it } from "vitest";

import { eslintConfig, runCodelint, runCodelintText, runLinters } from "../src/export";

describe("@yangzw/codelint-cli 对外 API", () => {
	it("转导出 api 的校验能力", () => {
		expect(runCodelint).toBeTypeOf("function");
		expect(runCodelintText).toBeTypeOf("function");
		expect(runLinters).toBeTypeOf("function");
	});
	it("转导出各校验器预设", () => {
		expect(eslintConfig.length).toBeGreaterThan(0);
	});
});