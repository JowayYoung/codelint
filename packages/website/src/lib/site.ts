const API_INSTALL_COMMAND = "npm i -D @yangzw/codelint-api";
const CLI_INSTALL_COMMAND = "npm i -D @yangzw/codelint-cli";
const GITHUB_URL = "https://github.com/JowayYoung/codelint";
const INSTALL_COMMAND = CLI_INSTALL_COMMAND;
const MAIL_ADDRESS = "young.joway@outlook.com";
const NPM_URL = "https://www.npmjs.com/package/@yangzw/codelint-cli";
const OG_IMAGE_PATH = "/codelint/og.png";
const SITE_BASE_PATH = "/codelint";
const SITE_ORIGIN = "https://jowayyoung.github.io";
const SITE_URL = `${SITE_ORIGIN}${SITE_BASE_PATH}`;
const SKILL_INSTALL_COMMAND = "npm i -D @yangzw/codelint-skill";

const NAV_LINKS = [
	{ href: "#why", label: "为什么" },
	{ href: "#loop", label: "AI 闭环" },
	{ href: "#feature", label: "能力" },
	{ href: "#autofix", label: "自动修复" },
	{ href: "#usage", label: "接入" },
	{ href: "#rule", label: "规则" },
	{ href: "#roadmap", label: "路线" },
	{ href: "#faq", label: "FAQ" }
];

const DOCS_LINKS = [
	{ desc: "五条自研 Eslint 规则、七个校验器的完整职责，以及文件到校验器的归属规则。", href: "/docs/rules", label: "规则明细" },
	{ desc: "安装、命令、选项、退出码、配置文件语义，以及怎么接进 CI 与 pre-commit。", href: "/docs/cli", label: "命令行参考" },
	{ desc: "Node API、Vite 插件、webpack 插件与 VS Code 扩展的完整用法与配置项。", href: "/docs/plugins", label: "插件与编辑器" },
	{ desc: "SKILL.md 是什么、装在哪里、怎么让 AI 写完代码自己校验到退出码 0。", href: "/docs/ai", label: "AI 工作流" }
];

const PRODUCT_LINKS = [
	{ href: "#why", label: "为什么是现在" },
	{ href: "#loop", label: "AI 自检闭环" },
	{ href: "#feature", label: "核心能力" },
	{ href: "#autofix", label: "自动修复" },
	{ href: "#usage", label: "三步接入" },
	{ href: "#rule", label: "内置规则" },
	{ href: "#roadmap", label: "覆盖与路线" },
	{ href: "#faq", label: "常见问题" }
];

const RESOURCE_LINKS = [
	{ desc: "规则明细、命令行、插件与 AI 工作流的完整说明", href: "/docs", label: "文档" },
	{ desc: "源码、Issue 与 Discussions", href: GITHUB_URL, label: "GitHub 仓库" },
	{ desc: "包发布后的 npm 页面", href: NPM_URL, label: "npm 包" },
	{ desc: "装完后把 SKILL.md 交给 AI 助手", href: "/docs/ai", label: "AI Skill" }
];

export {
	API_INSTALL_COMMAND,
	CLI_INSTALL_COMMAND,
	DOCS_LINKS,
	GITHUB_URL,
	INSTALL_COMMAND,
	MAIL_ADDRESS,
	NAV_LINKS,
	NPM_URL,
	OG_IMAGE_PATH,
	PRODUCT_LINKS,
	RESOURCE_LINKS,
	SITE_BASE_PATH,
	SITE_ORIGIN,
	SITE_URL,
	SKILL_INSTALL_COMMAND
};