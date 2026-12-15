import type { Configuration } from "markdownlint";

// 与仓库根目录的 .markdownlint.json 保持一致，方便用户直接复用到 VSCode 的 Markdownlint 插件
const markdownlintConfig = {
	MD001: false,
	MD007: false,
	MD010: false,
	MD013: false,
	MD024: false,
	MD033: false,
	MD036: false,
	MD041: false,
	MD045: false,
	MD047: false
} satisfies Configuration;

export default markdownlintConfig;