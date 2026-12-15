import Chalk from "chalk";
import Figures from "figures";

const { blueBright, greenBright, redBright, yellowBright } = Chalk;
const { cross, info, tick, warning } = Figures;

const ACTION_TEXT = {
	fix: blueBright("自动修复"),
	help: yellowBright("使用信息"),
	helpCmd: yellowBright("命令使用信息"),
	init: blueBright("生成配置"),
	quiet: blueBright("简洁模式"),
	version: yellowBright("版本信息")
};

const CMD_TEXT = {
	cmd: greenBright("codelint"),
	desc: `Description:\n${redBright("easy-codelint")} 一个整合 Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint、Prettier 的一站式前端代码校验工具\n作者 ${yellowBright("JowayYoung")}\n邮箱 ${yellowBright("young.joway@outlook.com")}\n官网 ${yellowBright("https://yangzw.vip")}\n仓库 ${yellowBright("https://github.com/JowayYoung/easy-codelint")}`,
	judgeNode: yellowBright(`${warning} ${blueBright("Node")}当前版本过低，请更新到${blueBright("v22.0.0")}以上`),
	version: (ver = "1.0.0"): string => `${blueBright("easy-codelint")} ${ver} Produced by ${redBright("JowayYoung")}`
};

const CONFIG_TEXT = {
	invalid: redBright(`${cross} 配置文件格式错误`),
	judgeConfig: yellowBright(`${warning} 未找到 ${blueBright("codelint.config.ts")}，请执行${greenBright("codelint init")}生成配置文件`),
	loaded: greenBright(`${tick} 已加载配置 ${blueBright("%s")}`),
	unknownKey: yellowBright(`${warning} 配置项 ${blueBright("%s")} 不存在，已忽略`)
};

const INIT_TEXT = {
	doing: yellowBright("配置正在生成中......"),
	done: `${greenBright(`${tick} 配置初始成功`)}\n\n请执行${greenBright("codelint")}开始校验代码`,
	exists: yellowBright(`${warning} ${blueBright("codelint.config.ts")} 已存在，未覆盖`)
};

const LINTER_TEXT = {
	eslint: "Eslint",
	jsonlint: "Jsonlint",
	markdownlint: "Markdownlint",
	stylelint: "Stylelint",
	yamllint: "Yamllint"
};

const LINT_TEXT = {
	doing: yellowBright("代码校验中......"),
	empty: yellowBright(`${info} 没有找到需要校验的文件`),
	fixed: greenBright(`${tick} 已自动修复 %s 个问题`),
	none: greenBright(`${tick} 校验通过，未发现问题`),
	fail: (name: string, count: number): string => redBright(`${cross} ${name} 失败（${count} 个问题）`),
	pass: (name: string): string => greenBright(`${tick} ${name} 通过`)
};

const PROBLEM_TEXT = {
	formatJson: "字段未按字母升序排列，且缩进不是 tab",
	formatMarkdown: "文件末尾不应留有空行",
	formatYaml: "字段未按字母升序排列，且缩进不是 2 个空格",
	syntax: "语法错误"
};

const SUMMARY_TEXT = {
	problem: (count: number): string => redBright(`${cross} 发现 ${count} 个问题`)
};

type ActionTextType = keyof typeof ACTION_TEXT;

export {
	type ActionTextType,
	ACTION_TEXT,
	CMD_TEXT,
	CONFIG_TEXT,
	INIT_TEXT,
	LINT_TEXT,
	LINTER_TEXT,
	PROBLEM_TEXT,
	SUMMARY_TEXT
};