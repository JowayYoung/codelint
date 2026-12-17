import Chalk from "chalk";
import Figures from "figures";

const { blueBright, greenBright, redBright, yellowBright } = Chalk;
const { tick, warning } = Figures;

const ACTION_TEXT = {
	get config(): string {
		return blueBright("指定配置文件路径，默认从当前目录逐级向上查找");
	},
	get help(): string {
		return yellowBright("查看帮助");
	},
	get helpCmd(): string {
		return yellowBright("查看命令帮助");
	},
	get init(): string {
		return blueBright("生成 codelint.config.ts");
	},
	get lint(): string {
		return blueBright("运行所有启用的校验器");
	},
	linter: (name: string): string => blueBright(`只运行 ${name}`),
	get plain(): string {
		return blueBright("关闭彩色输出");
	},
	get quiet(): string {
		return blueBright("只输出汇总，不输出逐条问题");
	},
	get root(): string {
		return blueBright("指定项目根目录，默认当前目录");
	},
	get version(): string {
		return blueBright("查看版本号");
	}
};

const CMD_TEXT = {
	get cmd(): string {
		return greenBright("codelint");
	},
	get desc(): string {
		return `Description:\n${redBright("easy-codelint")} 一个整合 Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint、Htmllint、Prettier 的一站式前端代码校验工具\n作者 ${yellowBright("JowayYoung")}\n邮箱 ${yellowBright("young.joway@outlook.com")}\n官网 ${yellowBright("https://yangzw.vip")}\n仓库 ${yellowBright("https://github.com/JowayYoung/easy-codelint")}`;
	},
	get judgeNode(): string {
		return yellowBright(`${warning} ${blueBright("Node")}当前版本过低，请更新到${blueBright("v26.0.0")}以上`);
	},
	version: (ver = "1.0.0"): string => `${blueBright("easy-codelint")} ${ver} Produced by ${redBright("JowayYoung")}`
};

const CONFIG_TEXT = {
	get judgeConfig(): string {
		return yellowBright(`${warning} 未找到 ${blueBright("codelint.config.ts")}，请执行${greenBright("codelint init")}生成配置文件`);
	},
	get unknownKey(): string {
		return yellowBright(`${warning} 配置项 ${blueBright("%s")} 不存在，已忽略`);
	}
};

const INIT_TEXT = {
	get done(): string {
		return `${greenBright(`${tick} 配置初始成功`)}\n\n请执行${greenBright("codelint")}开始校验代码`;
	},
	get exists(): string {
		return yellowBright(`${warning} ${blueBright("codelint.config.ts")} 已存在，未覆盖`);
	}
};

const LINTER_TEXT = {
	eslint: "Eslint",
	htmllint: "Htmllint",
	jsonlint: "Jsonlint",
	markdownlint: "Markdownlint",
	prettier: "Prettier",
	stylelint: "Stylelint",
	yamllint: "Yamllint"
};

const LINT_TEXT = {
	get none(): string {
		return greenBright(`${tick} 校验通过，未发现问题`);
	}
};

export {
	ACTION_TEXT,
	CMD_TEXT,
	CONFIG_TEXT,
	INIT_TEXT,
	LINT_TEXT,
	LINTER_TEXT
};