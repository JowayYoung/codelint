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
		return blueBright("生成配置文件，按项目类型选择 .ts / .js / .json / .yaml");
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
		return yellowBright("查看版本号");
	}
};

const CMD_TEXT = {
	get cmd(): string {
		return greenBright("codelint");
	},
	get desc(): string {
		return `Description:\n${redBright("Codelint")} 是一个 Lint。将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖，一个 Lint 完成 Check、Fix、Format 三个校验工作。\n作者 ${yellowBright("JowayYoung")}\n邮箱 ${yellowBright("young.joway@outlook.com")}\n官网 ${yellowBright("https://jowayyoung.github.io/codelint")}\n仓库 ${yellowBright("https://github.com/JowayYoung/codelint")}`;
	},
	get judgeNode(): string {
		return yellowBright(`${warning} ${blueBright("Node")}当前版本过低，请更新到${blueBright("v26.0.0")}以上`);
	},
	version: (ver = "1.0.0"): string => `${blueBright("codelint")} ${ver} Produced by ${redBright("JowayYoung")}`
};

const INIT_TEXT = {
	done: (path: string): string => `${greenBright(`${tick} 配置初始成功：${path}`)}\n\n请执行${greenBright("codelint")}开始校验代码`,
	exists: (path: string): string => yellowBright(`${warning} ${blueBright(path)} 已存在，未覆盖`)
};

const LINT_TEXT = {
	get none(): string {
		return greenBright(`${tick} 校验通过，未发现问题`);
	}
};

export { ACTION_TEXT, CMD_TEXT, INIT_TEXT, LINT_TEXT };