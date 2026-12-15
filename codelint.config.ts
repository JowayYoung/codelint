import type { CodelintConfig } from "./src/export.ts";

export default {
	eslint: {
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
	stylelint: {
		enable: true,
		ignores: []
	},
	yamllint: {
		enable: true,
		ignores: []
	}
} satisfies CodelintConfig;