import { CODE } from "./highlight";
import { CLI_INSTALL_COMMAND } from "./site";

const CUSTOM_RULES = [
	{
		desc: "import 分组排序：外部类型（node: → @scope → 第三方）→ 外部值 → 内部类型（@/ → 相对路径）→ 内部值 → 副作用样式导入，外部组与内部组之间空一行；命名成员按绑定名分 PascalCase → camelCase → UPPER_SNAKE 并按字母升序，内联 type 成员拆成独立语句。",
		name: "codelint/sort-imports"
	},
	{
		desc: "相邻 export 块整体排序：export type 在 export 之前；内联 type 成员拆成独立语句，成员按导出名（a as b 取 b）分 PascalCase → camelCase → UPPER_SNAKE 并按字母升序。",
		name: "codelint/sort-exports"
	},
	{
		desc: "单个导出直接写在声明上，多导出统一收口到文件末尾，类型导出与普通导出分成两条语句。",
		name: "codelint/aggregate-exports"
	},
	{
		desc: "移除函数、箭头函数与方法体内的空行，模板字符串内部的空行不受影响。",
		name: "codelint/no-blank-lines-in-function"
	},
	{
		desc: "移除行注释与块注释，只保留 /// 三斜线指令与 #! shebang。需要解释的话留在回复里，不写进代码。",
		name: "codelint/no-comments"
	}
];

const LINTERS = [
	{
		desc: "自研：按标签层级 tab 缩进、清理空行、保留 pre / textarea 内部空白、校验未闭合与非法结束标签",
		files: "html",
		name: "Htmllint"
	},
	{
		desc: "stylelint-config-standard + 属性排序，仅放行 rpx 单位；scss 额外走 standard-scss 规则",
		files: "css · less · scss · vue · html（内嵌样式）",
		name: "Stylelint"
	},
	{
		desc: "eslint-config-love + @stylistic + typescript-eslint + React / Vue / HTML 规则集，tab 缩进、双引号、分号、对象键升序与内置排序规则；纯 JS 文件不要求类型标注",
		files: "js · ts · jsx · tsx · cjs · mjs · cjsx · mjsx · cts · mts · ctsx · mtsx · vue · html",
		name: "Eslint"
	},
	{
		desc: "社区默认规则集，关闭不适合代码仓库的若干规则，格式化时去掉文件末尾空行",
		files: "md · markdown",
		name: "Markdownlint"
	},
	{
		desc: "键名升序、tab 缩进、对象与数组展开；含注释只格式化不重排，package.json 保持原顺序",
		files: "json · jsonc",
		name: "Jsonlint"
	},
	{
		desc: "键名升序、两空格缩进、引号规范化；保留锚点、别名、合并键与注释",
		files: "yaml · yml",
		name: "Yamllint"
	},
	{
		desc: "格式化其余未被接管的文件；跳过 lockfile，识别不了的只清理末尾空行；最终所有文件由 Format 阶段统一清理行尾空格与末尾空行（Markdown 保留正文两空格硬换行，文件末尾空白仍会清理）",
		files: "json5 · graphql · handlebars · wxs 等 95 个扩展名",
		name: "Prettier"
	}
];

const FILE_MAPPING = [
	{ ext: ".html", linters: "Eslint → Stylelint → Htmllint" },
	{ ext: ".vue", linters: "Eslint → Stylelint" },
	{ ext: ".css · .less · .scss", linters: "Stylelint" },
	{ ext: ".js · .jsx · .cjs · .mjs · .cjsx · .mjsx", linters: "Eslint" },
	{ ext: ".ts · .tsx · .cts · .mts · .ctsx · .mtsx", linters: "Eslint" },
	{ ext: ".md · .markdown", linters: "Markdownlint" },
	{ ext: ".json · .jsonc", linters: "Jsonlint" },
	{ ext: ".yaml · .yml", linters: "Yamllint" },
	{ ext: ".json5 · .graphql · .pcss · .postcss · .wxs 等 95 个扩展名，以及 README、.prettierrc、.babelrc 等 30 个文件名", linters: "Prettier" },
	{ ext: ".log · .text · .txt 及其他未被任何校验器认领的文件", linters: "不参与校验" }
];

const CLI_COMMANDS = [
	{ desc: "跑完整个 Lint：Check → Fix → Format，可自动修复的会就地写回文件。", name: "codelint [files...]" },
	{ desc: "与上面的默认行为一致，名字写全一点更清楚。", name: "codelint lint [files...]" },
	{ desc: "只跑某一个校验器，例如 codelint eslint src/main.ts。", name: "codelint <linter> [files...]" },
	{ desc: "生成 codelint.config.ts / .js / .json / .yaml；已有配置不会被覆盖。", name: "codelint init" },
	{ desc: "打印版本号。", name: "codelint -v, --version" },
	{ desc: "打印帮助。", name: "codelint -h, --help" }
];

const CLI_OPTIONS = [
	{ desc: "关闭彩色输出，AI 解析输出时始终加上。", name: "-p, --plain" },
	{ desc: "只输出汇总，不打印逐条问题。", name: "-q, --quiet" },
	{ desc: "指定配置文件路径，默认从当前目录逐级向上查找。", name: "-c, --config <file>" },
	{ desc: "指定项目根目录，默认当前工作目录。", name: "-r, --root <dir>" },
	{ desc: "打印版本号。", name: "-v, --version" }
];

const LINTER_EXEC_ORDER = ["Eslint", "Stylelint", "Markdownlint", "Jsonlint", "Yamllint", "Htmllint", "Prettier"];

const LINTER_SUBCOMMANDS = ["eslint", "htmllint", "jsonlint", "markdownlint", "prettier", "stylelint", "yamllint"];

const QUICK_START = [
	{ command: CLI_INSTALL_COMMAND, desc: "安装即拥有一个 Lint（七个校验器）与一份默认配置，不需要再单独装 Eslint、Prettier 或任何插件。", title: "安装" },
	{ command: "npx codelint init", desc: "按项目类型生成 codelint.config.ts / .js / .json / .yaml；已有配置不会被覆盖。", title: "生成配置" },
	{ command: "npx codelint", desc: "跑完一个 Lint 的 Check、Fix 与 Format 并自动修复回写；也可以只跑一个，例如 npx codelint eslint src/main.ts。", title: "运行" }
];

const CONFIG_SEMANTICS = [
	{
		body: "从当前目录逐级向上查找，依次匹配 codelint.config.ts、.js、.json、.yaml，取第一个命中的。命令行找不到配置文件会直接报错退出。",
		title: "配置文件从哪来"
	},
	{
		body: "每个校验器只有 enable 与 ignores 两个参数。段落缺失表示该校验器不运行，写 enable: false 关闭。",
		title: "只有开关和忽略"
	},
	{
		body: "ignores 是 gitignore 风格的路径规则，追加在内置忽略规则之后：node_modules、dist、.git、coverage、.next 等永远不校验，各类 lockfile 也不参与校验与格式化。",
		title: "ignores 怎么写"
	},
	{
		body: `同一个文件可以被多个校验器叠加处理，按 ${LINTER_EXEC_ORDER.join(" → ")} 的固定顺序执行，随后由 Format 阶段统一兜底。`,
		title: "文件归谁管"
	},
	{
		body: "Prettier 只接管没有被其他校验器认领的文件，所以 .json、.md、.html 不会被它重复处理。",
		title: "Prettier 不抢活"
	},
	{
		body: "读文件时统一剥掉 UTF-8 BOM 并把行尾转成 LF，写回时不再带 BOM。带 BOM 或 CRLF 的文件被校验过一次之后，开头与行尾都会变成统一形态。",
		title: "文件读写会规范化"
	},
	{
		body: "没有 error 时退出码为 0，只有 warning 也是 0；存在 error 或配置、运行错误时为 1。可直接接入 CI 与 pre-commit。",
		title: "退出码"
	}
];

const DOCS_SIDEBAR = [
	{ href: "/docs", label: "概览" },
	{ href: "/docs/rules", label: "规则明细" },
	{ href: "/docs/cli", label: "命令行参考" },
	{ href: "/docs/plugins", label: "插件与编辑器" },
	{ href: "/docs/ai", label: "AI 工作流" }
];

const FAQS = [
	{
		answer: "装 Codelint 就自带 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint、Prettier 以及它们的预设，不用再单独装、也不用处理版本冲突。规则与格式化配置内置不可改，输出与退出码统一，还能自动修复回写并接入构建、编辑器与 AI 工作流。",
		question: "它和直接装 Eslint + Prettier 有什么区别？"
	},
	{
		answer: "CLI 是给命令行用的，提供 codelint 命令；API 是给 Node 程序用的，导出 runCodelint 与 runCodelintText。API 装上后会在项目根目录生成一份默认配置，所以只写脚本、不开终端的项目装 API 就够了。两者共用同一套规则与配置。",
		question: "为什么有 CLI 和 API 两个包？"
	},
	{
		answer: "配置文件从当前目录逐级向上查找，依次匹配 codelint.config.ts、.js、.json、.yaml，取第一个命中的。所以每个子包可以各写一份，也可以只在仓库根写一份、整棵树共用。命令行找不到配置文件会直接报错。",
		question: "配置文件是怎么找到的？"
	},
	{
		answer: "ignores 是 gitignore 风格的路径规则，追加在内置忽略规则之后：node_modules、dist、.git、coverage、.next 永远不校验，各类 lockfile 也不参与校验与格式化，package.json 会参与但字段保持原顺序不重排。",
		question: "ignores 怎么写？能排除什么？"
	},
	{
		answer: "需要 Node >= 26.0.0。CLI、API 与各插件都声明了同样的 engines，版本不满足时包管理器会直接拦下安装。",
		question: "对 Node 版本有要求吗？"
	},
	{
		answer: "用 pnpm 10 及以上时，pnpm 默认拦截依赖的安装脚本，需要在 pnpm-workspace.yaml 里加一行 allowBuilds: { \"@yangzw/codelint-api\": true }，配置文件才会自动生成。不放行也不影响使用，手动执行一次 codelint init 即可。",
		question: "用 pnpm 装完没有生成配置文件？"
	},
	{
		answer: "不会。它不读取用户目录或项目里的任何 Stylelint、Eslint、Prettier 配置，规则完全以 Codelint 内置的为准。所以你可以先把旧配置留在原地，确认新标准跑顺了再删。",
		question: "会读项目里原有的 .eslintrc 或 .prettierrc 吗？"
	},
	{
		answer: "通过 ignores 按路径或文件排除，或用 enable 关掉某个校验器。不开放逐条规则开关是有意为之：只有标准统一，仓库之间才不会各自漂移。",
		question: "规则改不了，遇到特殊情况怎么办？"
	},
	{
		answer: "安装 @yangzw/codelint-skill 后，把包里的 SKILL.md 放到 AI 助手读取技能说明的位置。它会告诉 AI 在本次会话代码写完时统一运行 codelint，把剩余问题修到退出码为 0 再结束任务。",
		question: "AI 写代码时怎么用它？"
	},
	{
		answer: "可自动修复的问题会直接写回磁盘；HTML 存在未闭合或多余结束标签时只报错不写入。VS Code 里保存修复合成一次撤销，不想自动改可以把 fixOnSave 设为 false。",
		question: "自动修复会改坏我的文件吗？"
	},
	{
		answer: "可以。没有 error 时退出码为 0，有 error 或配置、运行错误时为 1；所有校验器输出风格一致，不需要为不同工具各写一套解析。",
		question: "能接进 CI 或 pre-commit 吗？"
	},
	{
		answer: "不能。它只覆盖格式与静态可检问题，替代不了类型检查、单元测试和逻辑审查。类型感知规则会在项目存在 tsconfig.json 且文件被其收录时自动开启，用来补上纯静态检查看不到的那部分。",
		question: "它能替代类型检查和测试吗？"
	},
	{
		answer: "目前完整覆盖前端全链路（TS / JS / JSX / Vue、CSS / SCSS / Less、HTML、Markdown、JSON、YAML 等）。Go、Python、Rust 在路线图上，会沿用同一套接入方式：一个依赖、一份配置、一条命令。",
		question: "支持 Go、Python、Rust 吗？"
	}
];

function buildLinterLines(failing: string, errorText: string): string[] {
	return [...LINTER_EXEC_ORDER, "Format"].map(name => name === failing
		? `<span class="${CODE.error}">✖ ${name} ${errorText}</span>`
		: `<span class="${CODE.ok}">✔ ${name} 通过</span>`);
}

export {
	buildLinterLines,
	CLI_COMMANDS,
	CLI_OPTIONS,
	CONFIG_SEMANTICS,
	CUSTOM_RULES,
	DOCS_SIDEBAR,
	FAQS,
	FILE_MAPPING,
	LINTER_EXEC_ORDER,
	LINTER_SUBCOMMANDS,
	LINTERS,
	QUICK_START
};