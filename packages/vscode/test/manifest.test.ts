import { describe, expect, it } from "vitest";

import { buildManifest, pinDependencies } from "../build/manifest.ts";

describe("VSIX 插件清单改写", () => {
	it("workspace 依赖会被替换成精确版本号", () => {
		expect(pinDependencies({ "@yangzw/codelint-api": "workspace:*" }, "1.2.3")).toEqual({ "@yangzw/codelint-api": "1.2.3" });
	});
	it("普通依赖版本保持不变", () => {
		expect(pinDependencies({ chalk: "6.0.1" }, "1.2.3")).toEqual({ chalk: "6.0.1" });
	});
	it("插件名与入口会被改写", () => {
		const staged = buildManifest({
			main: "./dist/extension.js",
			name: "@yangzw/codelint-vscode",
			version: "1.0.0"
		});
		expect(staged.name).toBe("codelint");
		expect(staged.displayName).toBe("Codelint");
		expect(staged.main).toBe("./dist/extension.js");
	});
	it("发布时会移除只用于仓库的字段", () => {
		const staged = buildManifest({
			devDependencies: { vitest: "5.1.2" },
			files: ["dist"],
			name: "@yangzw/codelint-vscode",
			private: true,
			scripts: { build: "tsup" },
			version: "1.0.0"
		});
		expect(staged.devDependencies).toBeUndefined();
		expect(staged.files).toBeUndefined();
		expect(staged.private).toBeUndefined();
		expect(staged.scripts).toBeUndefined();
	});
	it("依赖会被钉到当前版本", () => {
		const staged = buildManifest({
			dependencies: { "@yangzw/codelint-api": "workspace:*" },
			name: "@yangzw/codelint-vscode",
			version: "1.0.0"
		});
		expect(staged.dependencies).toEqual({ "@yangzw/codelint-api": "1.0.0" });
	});
	it("没有依赖时不会写入依赖字段", () => {
		const staged = buildManifest({
			name: "@yangzw/codelint-vscode",
			version: "1.0.0"
		});
		expect(staged.dependencies).toBeUndefined();
	});
});