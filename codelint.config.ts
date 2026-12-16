import type { CodelintConfig } from "./src/export.ts";

export default {
	eslint: {
		enable: true,
		ignores: ["public/**"]
	},
	jsonlint: {
		enable: true,
		ignores: []
	},
	markdownlint: {
		enable: true,
		ignores: []
	},
	stylelint: {
		enable: true,
		ignores: ["public/**"]
	},
	yamllint: {
		enable: true,
		ignores: []
	}
} satisfies CodelintConfig;