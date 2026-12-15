import Chalk from "chalk";
import Figures from "figures";

const { blueBright, greenBright, redBright, yellowBright } = Chalk;
const { tick, warning } = Figures;

const ACTION_TEXT = {
	help: yellowBright("使用信息"),
	helpCmd: yellowBright("命令使用信息"),
	init: blueBright("生成配置"),
	quiet: blueBright("简洁模式"),
	version: blueBright("版本信息")
};

const CMD_TEXT = {
	cmd: greenBright("codelint"),
	desc: `Description:\n${redBright("easy-codelint")} 一个整合 Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint、Prettier 的一站式前端代码校验工具\n作者 ${yellowBright("JowayYoung")}\n邮箱 ${yellowBright("young.joway@outlook.com")}\n官网 ${yellowBright("https://yangzw.vip")}\n仓库 ${yellowBright("https://github.com/JowayYoung/easy-codelint")}`,
	judgeNode: yellowBright(`${warning} ${blueBright("Node")}当前版本过低，请更新到${blueBright("v22.0.0")}以上`),
	version: (ver = "1.0.0"): string => `${blueBright("easy-codelint")} ${ver} Produced by ${redBright("JowayYoung")}`
};

const CONFIG_TEXT = {
	judgeConfig: yellowBright(`${warning} 未找到 ${blueBright("codelint.config.ts")}，请执行${greenBright("codelint init")}生成配置文件`),
	unknownKey: yellowBright(`${warning} 配置项 ${blueBright("%s")} 不存在，已忽略`)
};

const INIT_TEXT = {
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
	none: greenBright(`${tick} 校验通过，未发现问题`)
};

export {
	ACTION_TEXT,
	CMD_TEXT,
	CONFIG_TEXT,
	INIT_TEXT,
	LINT_TEXT,
	LINTER_TEXT
};