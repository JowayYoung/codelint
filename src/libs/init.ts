import { existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { INIT_TEXT } from "../langs";

const CONFIG_CONTENT = `import type { CodelintConfig } from "easy-codelint";

export default {
	eslint: {
		enable: true,
		ignores: []
	},
	htmllint: {
		enable: true,
		ignores: []
	},
	jsonlint: {
		enable: true,
		ignores: []
	},
	markdownlint: {
		enable: true,
		ignores: []
	},
	prettier: {
		enable: true,
		ignores: []
	},
	stylelint: {
		enable: true,
		ignores: []
	},
	yamllint: {
		enable: true,
		ignores: []
	}
} satisfies CodelintConfig;`;

export function Init(cwd: string = process.cwd()): void {
	const configPath = join(resolve(cwd), "codelint.config.ts");
	if (existsSync(configPath)) {
		console.log(INIT_TEXT.exists);
		return;
	}
	writeFileSync(configPath, CONFIG_CONTENT, "utf8");
	console.log(INIT_TEXT.done);
}