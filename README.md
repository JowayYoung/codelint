# Codelint

> **Codelint — 给 AI 时代的代码立下规矩**

**Codelint** 是一个 Lint。将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖，一个 Lint 完成 Check、Fix、Format 三个校验工作。规则内置、自动修复、统一输出，让 AI 写完代码后，自己跑完最后一公里。

AI 写得越多，代码越需要有规矩。Prompt 会被遗忘，配置文件会各自为政。**Codelint** 将七个校验器、内置的规则与预设收进同一个依赖、一份配置，所有仓库、所有 AI 共用同一把尺。AI 写完代码后，自己跑完最后一公里。

- **只装单包**：七个校验器及其插件预设都是 **Codelint** 的依赖，不用单独安装，也没有版本冲突
- **一份配置**：根目录配置一个 `codelint.config.ts`，每个校验器只有 `enable` 与 `ignores` 两个参数
- **规则内置**：校验器规则与格式化配置全部写死在包里，不读取项目里的任何 `.eslintrc` / `.stylelintrc` / `prettierrc`
- **自动修复**：按照 `Check → Fix → Format` 执行，可修复的问题就地改写回文件，剩余问题统一输出

## 安装

```bash
npm i -D @yangzw/codelint-cli
```

只需程序化调用时安装 `@yangzw/codelint-api`：

```bash
npm i -D @yangzw/codelint-api
```

安装 `@yangzw/codelint-api`（或依赖它的 `@yangzw/codelint-cli`）时，会在项目根目录自动生成配置文件；也可以手动执行 `npx codelint init`。VSCode 插件以 VSIX 形式分发，无需在项目里安装任何依赖，安装与使用见[官网文档](https://jowayyoung.github.io/codelint/docs/plugins)。

> 使用 pnpm 时，pnpm 10+ 默认拦截依赖的安装脚本，需要在 `pnpm-workspace.yaml` 里放行 `@yangzw/codelint-api` 才会自动生成配置文件
>
> ```yaml
> allowBuilds:
>   "@yangzw/codelint-api": true
> ```

## 使用

```bash
npx codelint init          # 生成配置文件（.ts / .js / .json / .yaml）
npx codelint               # 运行整个 Lint：Check → Fix → Format
npx codelint eslint src    # 只运行某个 Linter，或只校验指定目录 / 文件
```

配置文件从当前目录逐级向上查找，依次匹配 `codelint.config.ts` / `.js` / `.json` / `.yaml`，取第一个命中的，只控制各 Linter 的开关与忽略路径：

```ts
import type { CodelintConfig } from "@yangzw/codelint-api";

export default {
	eslint: { enable: true, ignores: [] },
	htmllint: { enable: true, ignores: [] },
	jsonlint: { enable: true, ignores: [] },
	markdownlint: { enable: true, ignores: [] },
	prettier: { enable: true, ignores: [] },
	stylelint: { enable: true, ignores: [] },
	yamllint: { enable: true, ignores: [] }
} satisfies CodelintConfig;
```

段落缺失表示该 Linter 不运行，写 `enable: false` 关闭；`ignores` 是追加在内置忽略规则之后的 gitignore 风格规则。没有 error 时退出码为 `0`，存在 error 或配置 / 运行错误时为 `1`，可直接接入 CI。

## 覆盖范围

文件按扩展名归属到 Linter，同一个文件可以被多个 Linter 叠加处理：

| 文件类型 | Linter（执行顺序） |
| --- | --- |
| `.html` | Eslint → Stylelint → Htmllint |
| `.css` `.less` `.scss` | Stylelint |
| `.js` `.jsx` `.cjs` `.mjs` `.cjsx` `.mjsx` `.ts` `.tsx` `.cts` `.mts` `.ctsx` `.mtsx` | Eslint |
| `.vue` | Eslint → Stylelint |
| `.md` `.markdown` | Markdownlint |
| `.json` `.jsonc` | Jsonlint |
| `.yaml` `.yml` | Yamllint |
| `.json5` `.graphql` `.pcss` `.postcss` `.wxs` 等 95 个扩展名称，以及 `README` `.prettierrc` `.babelrc` 等 30 个文件名 | Prettier |
| `.log` `.text` `.txt` 及其他未被任何 Linter 认领的文件 | 无 |

Linter 叠加时按固定顺序执行：`Eslint → Stylelint → Markdownlint → Jsonlint → Yamllint → Htmllint → Prettier`，随后由 Format 阶段统一兜底。Prettier 只接管没有被其他 Linter 认领的文件，所以 `.json`、`.md`、`.html` 不会被它重复处理；完整名单见 [packages/core/src/base/match.ts](packages/core/src/base/match.ts)。

Format 阶段在跑完整 Lint 时对所有文本文件生效（lock 文件与二进制文件除外）：清掉行尾空白与文件末尾换行；Markdown 保留正文里的两空格硬换行，只清末尾。读文件时统一剥掉 UTF-8 BOM 并把行尾转成 LF，写回时不再带 BOM。

## 项目组成

| 包 | 说明 |
| --- | --- |
| `@yangzw/codelint-api` | 对外 API 门面，安装时将配置文件部署到项目根目录 |
| `@yangzw/codelint-cli` | 命令行工具，提供 `codelint` 命令 |
| `@yangzw/codelint-config` | 各 Linter 的内置预设与 `codelint` 自定义 Eslint 规则 |
| `@yangzw/codelint-core` | Lint 引擎，执行 Check、Fix 和 Format |
| `@yangzw/codelint-skill` | 面向 AI 助手的 Skill 说明 |
| `@yangzw/codelint-vite` | Vite 插件，构建期校验并阻断 |
| `@yangzw/codelint-vscode` | VSCode 插件，以 VSIX 形式分发 |
| `@yangzw/codelint-webpack` | Webpack 插件，构建期校验并阻断 |
| `@yangzw/codelint-website` | 官网，提供完整文档与安装指引 |

同一个 Lint 提供六种接入形态：**Node API**、**CLI 命令**、**Vite 插件**、**Webpack 插件**、**VSCode 插件**、**AI Skill**。

## 内部架构

依赖单向流动，每层只做一件事：

```text
config ──→ core ──→ api ──→ cli / vite / webpack / vscode
```

| 层 | 包 | 职责 |
| --- | --- | --- |
| 预设 | `@yangzw/codelint-config` | 提供所有内置规则与预设配置，不依赖任何内部子包 |
| 引擎 | `@yangzw/codelint-core` | 实现核心处理流程（Check → Fix → Format）与文件归属逻辑，只依赖 `config` |
| 门面 | `@yangzw/codelint-api` | 统一对外入口，重新导出 `core` 的能力与 `config` 的配置 |
| 接入 | `@yangzw/codelint-cli` `@yangzw/codelint-vite` `@yangzw/codelint-webpack` `@yangzw/codelint-vscode` | 只通过 `api` 调用核心流程 |

两个例外：

- `@yangzw/codelint-cli` 另外直接引用 `@yangzw/codelint-core/langs`，只为拿到 CLI 输出文案
- `@yangzw/codelint-vscode` 主线程走 `@yangzw/codelint-api/light` 轻量入口（只加载类型与文本工具，不加载 Eslint、Prettier 等重依赖），校验逻辑收在 worker 线程走完整 `@yangzw/codelint-api`

## 文档

规则明细、插件选项、编辑器行为、AI 工作流等完整说明相见官网：<https://jowayyoung.github.io/codelint/docs>。

源码与问题反馈：<https://github.com/JowayYoung/codelint>。

## 开发

```bash
pnpm run purge            # 清理产物
pnpm run init             # 安装依赖
pnpm run check            # 类型检查
pnpm run build            # 构建应用
pnpm run lint             # 校验代码
pnpm run test             # 测试代码
pnpm run serve            # 启动官网
pnpm run pack             # 打包 VSCode 插件
pnpm run release          # 发布应用
pnpm run commit           # 提交代码
```

Node 版本要求 `>= 26.0.0`。完整的脚本清单、目录结构、跨包引用、依赖策略、桶文件约定等开发约定详见 [docs/development.md](./docs/development.md)。

## License

[MIT](./LICENSE)