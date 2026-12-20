# codelint

一个整合 **Eslint**、**Stylelint**、**Markdownlint**、**Jsonlint**、**Yamllint**、**Htmllint**、**Prettier** 的一站式前端代码校验工具。

只需要装一个包、写一个 `codelint.config.ts`，剩下的全部由本工具接管。

## 特性

- **只装一个包**：Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint、Htmllint、Prettier 及其全部插件预设都是 `codelint` 的依赖，用户不需要再单独安装
- **一个配置文件**：根目录放一个 `codelint.config.ts`，每个工具只有 `enable` 与 `ignores` 两个参数
- **规则强制内置**：Eslint、Stylelint、Htmllint、Prettier 的规则与格式化配置都写死在包里，用户改不了，也不读取用户目录下的任何 Eslint / Stylelint / Prettier 配置
- **自带格式化**：JSON、YAML 与 HTML 既是检查器也是格式化器；其余不属于上述校验器的文件交给 Prettier 格式化；最终由 Format 阶段兜底清理所有文件的行尾空格与末尾空行（Markdown 保留正文行尾两空格的硬换行，文件末尾空白仍会清理）；统一按 lint → format → fix 流程自动修复可修复的问题并回写
- **统一输出**：七个工具的输出风格一致，退出码统一，方便接入 CI
- **多种形态**：同一个工具提供 CLI 命令、Node API、Vite 插件、webpack 插件与 VS Code 插件，另外提供 AI Skill，让 AI 写完代码后自己校验并修复到通过

## 包

| 包 | 说明 |
| --- | --- |
| `@codelint/cli` | 命令行工具，提供 `codelint` 命令 |
| `@codelint/api` | 对外 API 门面，并负责在安装时把配置文件部署到项目根 |
| `@codelint/core` | 校验引擎，封装七个校验器的执行与结果上报 |
| `@codelint/config` | 各校验器的内置预设配置与 `codelint` 自定义 Eslint 规则 |
| `@codelint/vite` | Vite 插件，构建期校验并阻断 |
| `@codelint/webpack` | webpack 插件，构建期校验并阻断 |
| `@codelint/skill` | 面向 AI 助手的 Skill 说明 |
| `@codelint/vscode` | VS Code 插件，以 VSIX 形式分发 |

依赖是单向的：`config` → `core` → `api` → 各接入包（`cli` / `vite` / `webpack` / `vscode`）。

## 安装

装 `@codelint/cli` 即可拿到命令与配置文件：

```bash
npm i -D @codelint/cli
```

只需要程序化调用时，装 `@codelint/api`：

```bash
npm i -D @codelint/api
```

> 用 pnpm 时，pnpm 10+ 默认拦截依赖的安装脚本，需要在 `pnpm-workspace.yaml` 里放行 `@codelint/api` 才会自动生成配置文件：
>
> ```yaml
> allowBuilds:
>   "@codelint/api": true
> ```

也可以直接安装 VS Code 插件，无需在项目里安装任何依赖。

## 使用

### 1. 生成配置

`@codelint/api` 安装完成时会在项目根生成配置文件，`codelint.config.ts` 也可以手动生成：

```bash
npx codelint init
```

配置文件按项目类型自动选择格式：有 `tsconfig.json` 用 `.ts`，ESM 项目用 `.js`，其余用 `.json`，没有 `package.json` 的纯文档项目用 `.yaml`。以 `.ts` 为例：

```ts
import type { CodelintConfig } from "@codelint/api";

export default {
	eslint: {
		enable: true,
		ignores: []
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
```

`.ts` 模板里的类型导入会指向项目里实际装着的那个包（`@codelint/cli` 或 `@codelint/api`），两个都没装时就不写这行导入，免得编辑器里报一个解析不出来的模块。

### 2. 执行校验

```bash
# 运行所有启用的校验器，并自动修复可修复的问题
npx codelint

# 只跑单个工具
npx codelint eslint
npx codelint stylelint
npx codelint markdownlint
npx codelint jsonlint
npx codelint yamllint
npx codelint htmllint
npx codelint prettier

# 只校验指定文件或目录
npx codelint src
npx codelint src/main.ts
```

### 命令与选项

| 命令 | 说明 |
| --- | --- |
| `codelint` | 运行所有启用的校验器 |
| `codelint lint` | 同上 |
| `codelint eslint` | 只运行 Eslint |
| `codelint stylelint` | 只运行 Stylelint |
| `codelint markdownlint` | 只运行 Markdownlint |
| `codelint jsonlint` | 只运行 Jsonlint |
| `codelint yamllint` | 只运行 Yamllint |
| `codelint htmllint` | 只运行 Htmllint |
| `codelint prettier` | 只运行 Prettier |
| `codelint init` | 生成配置文件 |

| 选项 | 说明 |
| --- | --- |
| `-c, --config <file>` | 指定配置文件路径，默认从当前目录逐级向上查找 |
| `-p, --plain` | 关闭彩色输出 |
| `-q, --quiet` | 只输出汇总，不输出逐条问题 |
| `-r, --root <dir>` | 指定项目根目录，默认当前目录 |
| `-v, --version` | 查看版本号 |
| `-h, --help` | 查看帮助 |

退出码：`0` 表示没有 error（可能仍有 warning），`1` 表示存在 error 或配置 / 运行错误。

## Vite 插件

构建前跑一遍全量校验，发现 error 直接中断构建；dev 阶段改文件时实时校验并把问题打到终端。

```bash
npm i -D @codelint/vite
```

```ts
// vite.config.ts
import { codelint } from "@codelint/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [codelint()]
});
```

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `cwd` | 当前目录 | 校验根目录 |
| `files` | 整个项目 | 要校验的文件或目录 |
| `lintOnBuild` | `true` | 构建前是否校验 |
| `lintOnDev` | `true` | dev 阶段是否实时校验 |

## webpack 插件

构建产物生成前跑一遍全量校验，error 写进 `compilation.errors`，构建随之失败；warning 写进 `compilation.warnings`。dev/watch 阶段改文件时实时校验变更文件，问题写进 `compilation.warnings`，不修改文件内容。

```bash
npm i -D @codelint/webpack
```

```js
// webpack.config.js
const { CodelintWebpackPlugin } = require("@codelint/webpack");

module.exports = {
	plugins: [new CodelintWebpackPlugin()]
};
```

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `cwd` | 编译上下文目录 | 校验根目录 |
| `files` | 整个项目 | 要校验的文件或目录 |
| `lintOnBuild` | `true` | 构建前是否校验 |
| `lintOnDev` | `true` | dev/watch 阶段变更文件是否实时校验 |

## VS Code 插件

装上即用，不需要在项目里安装任何依赖，也不需要写配置文件。

```bash
pnpm run packext
```

产物是 `packages/vscode/dist/codelint-<version>.vsix`，用 `code --install-extension packages/vscode/dist/codelint-<version>.vsix` 安装。

### 行为

- **诊断**：打开或修改文件后自动校验，问题以波浪线标出，来源与规则名会显示在问题面板里。可自动修复的问题同样会标出来（保存后消失），无法修复的问题会一直保留
- **保存即修复**：保存文件时自动执行可修复的格式化与修复（import 排序、JSON 字段排序、YAML 缩进、CSS 颜色写法、HTML 缩进等），一次保存对应一次撤销
- **修复当前文件**：命令面板执行 `Codelint: 修复当前文件`
- **快速修复**：光标停在波浪线处，点灯泡或按 `Ctrl+.` 执行 `Codelint：修复所有可自动修复的问题`，效果与保存修复一致
- **行尾空格高亮**：打开或修改文件时实时匹配行尾空格并高亮，仅作视觉提示，跳过 `markdown` 与 `mdx`
- **与 CLI 同一条流程**：保存时调用核心的 `runCodelintText`，按 lint → format → fix 执行；插件不再自己改文本，各校验器先修复各自负责的内容，最终由 Format 阶段兜底清理行尾空格与末尾空行（Markdown 保留正文行硬换行，文件末尾空白仍会清理）

### 设置项

| 设置项 | 默认值 | 说明 |
| --- | --- | --- |
| `codelint.enable` | `true` | 启用校验与自动修复 |
| `codelint.fixOnSave` | `true` | 保存文件时自动修复并格式化 |
| `codelint.lintOnChange` | `true` | 编辑文件时自动校验，关掉后只在保存时修复 |
| `codelint.lintDelay` | `300` | 停止输入多少毫秒后触发校验 |

### 与配置文件的关系

- 工作区里存在 `codelint.config.*` 时，插件按其中的 `enable` 与 `ignores` 执行
- 不存在时，七个校验器默认全部开启，忽略规则沿用内置规则

### 性能设计

- 校验跑在独立的工作线程里，不占用扩展宿主的主线程，输入与命令响应不会被校验过程卡住
- 编辑线程只加载轻量的文本工具，Eslint、Prettier、Stylelint 等依赖仅在工作线程内按需加载，扩展激活本身几乎不耗时
- 停止输入 `codelint.lintDelay` 毫秒后才触发校验，同一文件的连续请求只保留最后一次
- 校验结果缓存复用，同一份内容重复校验不重复计算；文件没有可修复问题时保存直接放行
- 停止输入一段时间后会在后台预计算修复结果，之后的保存与快速修复基本即时返回

### 注意事项

- 插件作用于 `file` 与 `vscode-userdata` 协议的文件（含 VS Code 的 `settings.json` 等配置文档），所有文件类型（含无扩展名与未知后缀）都会参与兜底清理，仅跳过未保存的虚拟文档
- 行尾空格高亮对所有文本文件生效，跳过 `markdown` 与 `mdx`，避免破坏行尾两个空格的硬换行；清理行为跟随统一流程：各校验器先修复各自负责的内容，最终由 Format 阶段兜底移除行尾空格与末尾空行（Markdown 保留正文行硬换行，文件末尾空白仍会清理），不论文件类型与是否被忽略
- 编辑器打开的文件不论是否在当前工作区内都会参与校验与修复；工作区外的文件以自身所在目录作为校验根目录
- 各类 lockfile 由全局锁文件规则排除，不参与任何校验与格式化，避免与包管理器的写入互相打架；`package.json` 会参与校验与格式化，但字段保持原有顺序
- 若同时开启了编辑器内置的「保存时格式化」，内置格式化会在本插件修复之后执行，最终格式以内置格式化结果为准
- 项目存在 `tsconfig.json` 时会开启 Eslint 的类型感知规则，首次校验需要构建 TypeScript 程序，耗时较长

## AI Skill

`@codelint/skill` 是一份面向 AI 助手的使用说明，让 AI 在写完代码后自己调用本工具校验并修复到通过：

```bash
npm i -D @codelint/skill
```

- Skill 只包含一份 `SKILL.md`，装完在 `node_modules/@codelint/skill/SKILL.md`
- 它不执行校验本身，而是告诉 AI 什么时候调用、怎么调用 CLI / API、怎么解读输出、怎么修复剩余问题
- 约定 AI 在**本次会话的代码全部写完**后再统一运行一次，不要每生成一个文件就跑一遍
- 内置了常用风格速查，让 AI 一次写对，减少校验往返

## 配置说明

### 配置文件格式

从当前目录逐级向上查找，按下列顺序取第一个命中的文件：

`codelint.config.ts` → `.mts` → `.cts` → `.js` → `.mjs` → `.cjs` → `.json` → `.yaml` → `.yml`

### 段落语义

- **段落缺失** → 该工具不运行
- **段落存在** → 默认运行，写 `enable: false` 才关闭
- `ignores` → gitignore 风格的忽略规则，追加在内置忽略规则之后

```ts
export default {
	eslint: {
		enable: true,
		ignores: ["**/legacy/**"]
	},
	stylelint: {
		enable: false
	}
} satisfies CodelintConfig;
```

### 内置忽略规则

以下目录永远不会被校验：`node_modules`、`dist`、`dist-vscode`、`coverage`、`.git`、`.next`。

此外：

- 所有锁文件由 `@codelint/config` 的 `LOCK_IGNORES` 统一排除，对所有校验器与 Format 阶段同时生效：`*.lock`、`*.lockb`、`*.lockfile`、`*.lock.json`、`*.opam.locked`、`.terraform.lock.hcl`、`cabal.project.freeze`、`Cartfile.resolved`、`conda-lock.yml`、`cpanfile.snapshot`、`gems.locked`、`go.sum`、`go.work.sum`、`Manifest.toml`、`npm-shrinkwrap.json`、`Package.resolved`、`package-lock.json`、`packages-lock.json`、`pnpm-lock.yaml`、`project.assets.json`、`pylock.toml`、`vcpkg-lock.json`
- `jsonlint` 默认排除 `*.min.json`

各类 lockfile 由包管理器维护，排序与缩进会被包管理器的写入覆盖，因此统一排除且内容保持原样。各校验器 `ignores` 命中的普通文件不会参与对应校验器的校验与格式化，但仍会被 Format 阶段兜底清理行尾空格与末尾空行（Markdown 保留正文行硬换行，文件末尾空白仍会清理）。

## 各工具的检查内容

| 工具 | 检查内容 |
| --- | --- |
| **Eslint** | `eslint-config-love` + `@stylistic` + `typescript-eslint` + React / Vue / HTML 规则集，tab 缩进、双引号、分号、无尾逗号、对象键升序，以及内置的 import / export 排序（含成员）、export 聚合、函数体去空行、去注释规则 |
| **Stylelint** | `stylelint-config-standard` + `standard-scss` + `stylelint-order` 属性排序 + `stylelint-prettier`，rpx 等单位放行；格式化时去掉文件末尾换行 |
| **Markdownlint** | 默认关闭 MD001、MD007、MD010、MD013、MD024、MD033、MD036、MD041、MD045、MD047；保留正文行尾两个空格的硬换行，格式化时去掉文件末尾空格与空行 |
| **Jsonlint** | 字段按字母升序排列（`package.json` 除外，保持原有顺序）、tab 缩进、对象与数组一律展开；`json` 即使带注释也不允许尾随逗号并会自动移除，`jsonc` 允许尾随逗号；格式化时去掉文件末尾换行 |
| **Yamllint** | 字段按字母升序排列（含锚点、别名或合并键的文档跳过排序）、两个空格缩进、引号风格规范化；格式化时去掉文件末尾换行 |
| **Htmllint** | 自研 HTML 校验与格式化：按标签层级用 tab 缩进、清理空行、保留 `pre` / `textarea` 内部缩进、内联元素保持同一行不额外插入空白，校验未闭合与非法结束标签，去掉文件末尾换行 |
| **Prettier** | 只接管未被上述校验器覆盖的文件：Prettier 能识别的格式负责格式化，识别不了的只去掉末尾空行；跳过忽略规则命中的文件与全局锁文件，二进制文件不处理；最终统一由 Format 阶段兜底 |

### 文件类型归属

| 工具 | 负责的文件类型 |
| --- | --- |
| **Eslint** | `js`、`ts`、`jsx`、`tsx`、`cjs`、`cjsx`、`mjs`、`mjsx`、`cts`、`ctsx`、`mts`、`mtsx`、`vue`、`html` |
| **Stylelint** | `css`、`less`、`scss`、`vue`、`html`（后两者只查内嵌样式） |
| **Markdownlint** | `md`、`markdown` |
| **Jsonlint** | `json`、`jsonc` |
| **Yamllint** | `yaml`、`yml` |
| **Htmllint** | `html` |
| **Prettier** | 未被以上六者接管的文件（如 `json5`、`graphql`、`handlebars`、`mdx`、`pcss`、`htm` 等），识别不了的只清理末尾空行 |
| **Format** | 所有文件（兜底）：清理行尾空格与末尾空行，Markdown 保留正文行尾两空格的硬换行并清理文件末尾空白 |

`html` 的执行顺序固定为 Eslint → Stylelint → Htmllint，最后交给 Htmllint 负责缩进与闭合校验。Prettier 不接管上述校验器扩展名的文件，只处理剩余文件。整体流程固定为 lint → format → fix：校验器先检查并就地修复各自负责的文件，Format 阶段最后兜底所有文件，清理行尾空格与末尾空行（Markdown 保留正文行尾两空格的硬换行，文件末尾空白仍会清理），CLI、Vite、webpack 与 VS Code 插件共用同一条流水线。

### JSON 与 YAML 的格式化规则

**JSON**：

- 无注释的 JSON 文件字段按字母升序排列（使用码位顺序，整数字段名如 `1` `10` `2` 也按字典序）
- 含注释的 JSON 文件只做格式化，**不重排字段**，注释与原有顺序完整保留
- 缩进使用 **tab**
- 对象与数组一律展开，不做同行压缩
- 数字与字符串保留原始写法（包括转义序列），不会丢失精度
- `.jsonc` 允许尾随逗号，`.json` 不允许
- `package.json` 会参与校验与格式化，但**不重排字段**，保持包管理器维护的原有顺序
- `*.min.json` 默认排除；所有 lock 文件由全局锁文件规则排除
- 格式化后去掉文件末尾换行，文件以最后一个字符结尾

**YAML**：

- 无注释且不含锚点、别名、合并键的 YAML 文件字段按字母升序排列（**序列元素的顺序保持不变**）；含引用或合并键的文档保持原顺序以保留引用关系
- 含注释的 YAML 文件只做格式化，**不重排字段**，注释与原有顺序完整保留
- 缩进使用 **两个空格**
- 引号风格由 Prettier 统一规范化
- 锚点、别名、块标量、多文档都会完整保留，多文档之间只保留一个 `---` 分隔符
- 所有 lock 文件由全局锁文件规则排除
- 格式化后去掉文件末尾换行，文件以最后一个字符结尾

**HTML**：

- 缩进使用 **tab**，按标签层级自动展开
- 移除块级标签之间的多余空行
- `pre`、`textarea` 内部空白原样保留；`script`、`style` 只重排整体缩进基准，内部相对缩进保留
- 内联元素与相邻文本保持在同一行，不引入额外空白节点；容器内只有内联内容时整体占一行
- 未闭合标签报 `unclosed-tag` 错误，多余的结束标签或给空元素写结束标签报 `unexpected-close-tag` 错误，存在错误时不修改文件；`li`、`p`、`td` 等可选结束标签会自动补全不报错
- 格式化后去掉文件末尾换行，文件以最后一个字符结尾

### Eslint 内置格式化规则

`codelint` 内置了五条可自动修复的 Eslint 规则，规则名统一挂在 `codelint` 插件下：

| 规则 | 作用 |
| --- | --- |
| `codelint/sort-imports` | import 语句分组排序：第三方与自有模块之间空一行，先 `type` 后普通，再按 `node:` 内置 → `@` 作用域包 → 普通包（自有模块为 `@/` 别名 → 相对路径）细分，副作用样式导入排最后；命名导入成员按字母排序；混合的 `type` 成员会拆成独立的 `import type` 语句并保留导入属性 |
| `codelint/sort-exports` | 相邻的 export 块整体排序：`export type` 块在 `export` 块之前，块内成员按 PascalCase → camelCase → UPPER_SNAKE 分段并按字母升序；含 `export const` 等非排序导出时整组保持原样 |
| `codelint/aggregate-exports` | 统一 export 写法：文件只有一个 export 时保留在声明上；出现多个 export 时把 `export` 关键字从声明上摘掉，统一在文件末尾输出 `export type { ... }` 与 `export { ... }` 两条独立语句（类型导出与普通导出分开）；`export default`、`export * from` 与 `export { ... } from` 不做处理 |
| `codelint/no-blank-lines-in-function` | 移除函数、箭头函数与方法体内的空行，模板字符串内的空行不受影响 |
| `codelint/no-comments` | 移除代码中的行注释与块注释，保留 `///` 三斜线指令 |

## 程序化调用

```ts
import { runCodelint } from "@codelint/api";

const result = await runCodelint({
	cwd: process.cwd()
});

console.log(result.errorCount, result.warningCount);
```

也可以对一段文本做校验并拿到修复后的内容（VS Code 插件用的就是这层接口）：

```ts
import { runCodelintText } from "@codelint/api";

const result = await runCodelintText({
	cwd: process.cwd(),
	filePath: "src/main.ts",
	text: "const msg = 'demo'"
});

console.log(result.content, result.problems);
```

`runCodelintText` 默认会顺带修复并返回修复后的内容。传入 `fix: false` 则只校验不修改，此时可自动修复的问题也会出现在 `problems` 里（VS Code 插件的波浪线就是这么来的）：

```ts
const result = await runCodelintText({
	cwd: process.cwd(),
	filePath: "src/main.ts",
	text: "const msg = 'demo'",
	fix: false
});

console.log(result.problems);
```

`filePath` 必须位于 `cwd` 内（相对路径按 `cwd` 解析），否则会直接抛错，避免文件被静默跳过。

也可以单独取到内置的配置对象：

```ts
import { eslintConfig, markdownlintConfig, stylelintConfig } from "@codelint/api";
```

## 说明

- **Node 版本**：需要 `>= 26.0.0`，与 `package.json` 的 `engines` 保持一致
- **TypeScript 类型感知**：`eslint-config-love` 开启了类型感知规则。项目内存在 `tsconfig.json` 时，只有被其收录的文件会启用类型感知规则；其余文件与不存在 `tsconfig.json` 的项目会自动关闭类型感知规则，保证任何项目都能正常解析，不会出现满屏的解析错误
- **`typescript` 版本**：`typescript-eslint@8` 的 peer 依赖要求 `typescript >= 4.8.4 < 6.1.0`，所以本项目锁的是 `typescript@6.0.3` 而不是最新的 7.x

## 开发

本项目使用 **pnpm** 管理依赖（workspace monorepo），所有依赖版本精确锁定，不带 `^` 与 `~`。

```bash
pnpm install          # 安装依赖
pnpm run build        # 构建全部包
pnpm run check        # 类型检查
pnpm test             # 单元测试
pnpm run lint         # 用本工具校验并自动修复本仓库
pnpm run pack:vsix  # 打包 VS Code 插件
pnpm run web:dev      # 启动官网开发服务器
```

### 目录结构

```text
.
├── packages/
│   ├── api/        @codelint/api      公开 API 收口 + 配置文件模板与部署
│   ├── cli/        @codelint/cli      命令行入口
│   ├── config/     @codelint/config   各校验器预设与自定义 Eslint 规则
│   ├── core/       @codelint/core     校验引擎
│   ├── skill/      @codelint/skill    AI Skill 说明
│   ├── vite/       @codelint/vite     Vite 插件
│   ├── vscode/     @codelint/vscode   VS Code 插件
│   ├── website/    @codelint/website  官网（Next.js）
│   └── webpack/    @codelint/webpack  webpack 插件
├── build/          仓库级脚本
├── pnpm-workspace.yaml
└── vitest.config.ts
```

每个包内部沿用统一的目录约定：按职责拆成复数命名的子目录，统一以 `index.ts` 作为**桶文件（barrel）**对外暴露。

引用约定：

- **跨目录引用一律走桶文件**：`import { findFiles } from "../base"`，不写 `../base/files`
- **同目录内引用用相对路径**：`import { lintEslint } from "./eslint"`，避免桶文件与被引用文件互相引用形成循环依赖
- **桶文件内部统一聚合导出**：普通模块用 `export * from "./xxx"`；纯类型模块用 `export type * from "./types"`；默认导出模块用 `export { default as X } from "./xxx"`
- **对外 API 由各包的 `src/index.ts` 统一收口**：只挑选需要公开的类型与函数，不整包透出

### 跨包引用

包之间的依赖在 `package.json` 里用 `workspace:*` 声明，TypeScript 侧通过根 `tsconfig.json` 的 `paths` 指向源码，因此改完源码不需要先构建就能做类型检查：

```json
{
	"paths": {
		"@codelint/api": ["./packages/api/src/index.ts"],
		"@codelint/config": ["./packages/config/src/index.ts"],
		"@codelint/config/names": ["./packages/config/src/names.ts"],
		"@codelint/core": ["./packages/core/src/index.ts"],
		"@codelint/core/langs": ["./packages/core/src/langs/index.ts"]
	}
}
```

`@codelint/config/names` 与 `@codelint/core/langs` 是两个刻意开出的子路径：`names` 只放校验器名单与配置文件名这类纯数据，不加载任何预设；`langs` 只放文案。两者都不依赖重模块，可以被 `postinstall` 这类轻量脚本安全引用。

### 依赖装配

VS Code 插件把依赖原样随扩展分发，因此插件里的运行时行为与 CLI 完全一致，不会出现「编辑器里过了、CI 里没过」。装配用 `pnpm deploy --prod` 生成实体 `node_modules`：

```bash
pnpm --config.node-linker=hoisted --filter @codelint/vscode deploy --prod <dir>
```

依赖要放在入口文件旁边（`dist/node_modules`）而不是插件根目录，因为 `vsce` 收集文件时会硬排除根级的 `node_modules/**`。

### 依赖版本

`.npmrc` 里有两个开关：

- `legacy-peer-deps=true` —— npm 侧的 peer 冲突跳过开关
- `save-exact=true` —— 新增依赖时默认写入精确版本，不带 `^`

pnpm 侧用 `pnpm-workspace.yaml` 的 `peerDependencyRules.allowedVersions` 表达同样的意图：`eslint-plugin-react` 与 `eslint-plugin-sort-properties` 的 peer 范围还没跟上 Eslint 10，这里显式放行，避免 pnpm 额外装一份 Eslint 9。

`allowBuilds` 放行需要执行安装脚本的依赖（`esbuild` 供 tsup 使用，`@vscode/vsce-sign` 供 VSIX 签名使用）。

## License

[MIT](./LICENSE)