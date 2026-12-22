import type { CodelintConfig } from "@yangzw/codelint-api";

export default {
	eslint: {
		enable: true,
		ignores: ["packages/website/next-env.d.ts"]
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
} satisfies CodelintConfig;