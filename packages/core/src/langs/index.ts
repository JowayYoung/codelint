import Chalk from "chalk";
import Figures from "figures";

const { blueBright, yellowBright } = Chalk;
const { warning } = Figures;

const CONFIG_TEXT = {
	get judgeConfig(): string {
		return yellowBright(`${warning} 未找到配置文件（支持 ${blueBright("codelint.config.ts / .js / .json / .yaml")}），请执行 ${blueBright("codelint init")} 生成配置文件`);
	},
	get unknownKey(): string {
		return yellowBright(`${warning} 配置项 ${blueBright("%s")} 不存在，已忽略`);
	},
	get unsupportedFormat(): string {
		return yellowBright(`${warning} 不支持的配置文件格式 ${blueBright("%s")}，仅支持 ${blueBright(".ts / .js / .json / .yaml")}`);
	}
};

const LINTER_TEXT = {
	eslint: "Eslint",
	format: "Format",
	htmllint: "Htmllint",
	jsonlint: "Jsonlint",
	markdownlint: "Markdownlint",
	prettier: "Prettier",
	stylelint: "Stylelint",
	yamllint: "Yamllint"
};

export {
	CONFIG_TEXT,
	LINTER_TEXT
};