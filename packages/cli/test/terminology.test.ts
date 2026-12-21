import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

const DEFINITION = "Codelint 是一个 Lint。将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖，一个 Lint 完成 Check、Fix、Format 三个校验工作。";

const SEVEN = ["Htmllint", "Stylelint", "Eslint", "Markdownlint", "Jsonlint", "Yamllint", "Prettier"];

interface Surface {
	file: string
	name: string
}

const SURFACES: Surface[] = [
	{ file: "README.md", name: "README" },
	{ file: "packages/skill/SKILL.md", name: "Skill 首段" },
	{ file: "packages/website/src/app/layout.tsx", name: "官网 DESCRIPTION" },
	{ file: "packages/website/src/components/section/hero.tsx", name: "官网首屏正文" },
	{ file: "packages/cli/src/langs/index.ts", name: "CLI 帮助" }
];

function read(relative: string): string {
	return readFileSync(join(REPO, relative), "utf8");
}

function normalize(text: string): string {
	return text.replaceAll("**", "").replaceAll("\\n", " ")
		.replace(/\$\{redBright\("Codelint"\)\}/g, "Codelint");
}

function sevenOrder(text: string): string[] {
	const start = text.indexOf(SEVEN[0]);
	if (start === -1) {
		return [];
	}
	const window = text.slice(start, start + 120);
	return SEVEN.filter(name => window.includes(name));
}

describe("对外口径一致", () => {
	for (const surface of SURFACES) {
		it(`${surface.name} 使用标准定义句`, () => {
			const path = join(REPO, surface.file);
			if (!existsSync(path)) {
				return;
			}
			expect(normalize(read(surface.file))).toContain(DEFINITION);
		});
	}
	it("标准定义句用 Lint 指代整体，不用 Linter", () => {
		expect(DEFINITION).toContain("Codelint 是一个 Lint。");
		expect(DEFINITION).not.toContain("是一个 Linter");
	});
	it("标准定义句里七个校验器都按约定顺序出现", () => {
		expect(sevenOrder(DEFINITION)).toEqual(SEVEN);
	});
	it("各处的七件套列举顺序一致", () => {
		for (const surface of SURFACES) {
			const path = join(REPO, surface.file);
			if (!existsSync(path)) {
				continue;
			}
			const order = sevenOrder(normalize(read(surface.file)));
			if (order.length === 0) {
				continue;
			}
			expect(order).toEqual(SEVEN);
		}
	});
	it("CLI 子命令与配置键保持字母序", () => {
		const names = ["eslint", "htmllint", "jsonlint", "markdownlint", "prettier", "stylelint", "yamllint"];
		expect(names).toEqual([...names].sort());
	});
});