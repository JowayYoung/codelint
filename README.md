# Codelint

**Codelint — 给 AI 时代的代码立下规矩**

**Codelint** 是一个 Lint：将 `Htmllint`、`Stylelint`、`Eslint`、`Markdownlint`、`Jsonlint`、`Yamllint` 和 `Prettier` 收进同一个依赖，**一个 Lint 完成 Check、Fix 和 Format**。

AI 写得越多，代码越需要有规矩。Prompt 会被遗忘，配置文件会各自为政；Codelint 把七个校验器、内置规则与预设收进同一个依赖、一份配置，所有仓库、所有 AI 共用同一把尺——AI 写完代码后，自己跑完最后一公里。

- **只装一包**：七个校验器及其插件预设都是 Codelint 的依赖，不用单独安装，也没有版本冲突
- **一份配置**：根目录放一个 `codelint.config.ts`，每个校验器只有 `enable` 与 `ignores` 两个参数
- **规则内置**：规则与格式化配置全部写死在包里，不读取项目里的任何 `.eslintrc` / `.prettierrc`
- **自动修复**：按 `Check → Fix → Format` 执行，可修复的问题就地改写回文件，剩余问题统一输出

## 安装

```bash
npm i -D @codelint/cli
```

只需要程序化调用时安装 `@codelint/api`：

```bash
npm i -D @codelint/api
```

安装 `@codelint/api`（或依赖它的 `@codelint/cli`）时，会在项目根自动生成配置文件；也可以手动执行 `npx codelint init`。VS Code 插件以 VSIX 形式分发，不需要在项目里安装任何依赖，安装与使用见[官网](https://yangzw.vip)。

> 用 pnpm 时，pnpm 10+ 默认拦截依赖的安装脚本，需要在 `pnpm-workspace.yaml` 里放行 `@codelint/api` 才会自动生成配置文件：
>
> ```yaml
> allowBuilds:
>   "@codelint/api": true
> ```

## 使用

```bash
npx codelint init          # 生成配置文件（.ts / .js / .json / .yaml）
npx codelint               # 运行整个 Lint：Check → Fix → Format
npx codelint eslint src    # 只运行某一个 Linter，或只校验指定文件 / 目录
```

配置文件从当前目录逐级向上查找，依次匹配 `codelint.config.ts` / `.mts` / `.cts` / `.js` / `.mjs` / `.cjs` / `.json` / `.yaml` / `.yml`，取第一个命中的，只控制各 Linter 的开关与忽略路径：

```ts
import type { CodelintConfig } from "@codelint/api";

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

## 项目组成

| 包 | 说明 |
| --- | --- |
| `@codelint/cli` | 命令行工具，提供 `codelint` 命令 |
| `@codelint/api` | 对外 API 门面，安装时把配置文件部署到项目根 |
| `@codelint/core` | Lint 引擎，执行 Check、Fix 与 Format |
| `@codelint/config` | 各 Linter 的内置预设与 `codelint` 自定义 Eslint 规则 |
| `@codelint/vite` | Vite 插件，构建期校验并阻断 |
| `@codelint/webpack` | webpack 插件，构建期校验并阻断 |
| `@codelint/vscode` | VS Code 插件，以 VSIX 形式分发 |
| `@codelint/skill` | 面向 AI 助手的 Skill 说明 |
| `@codelint/website` | 官网（Next.js），完整文档与在线演示 |

同一个 Lint 提供六种接入形态：CLI 命令、Node API、Vite 插件、webpack 插件、VS Code 插件与 AI Skill。依赖单向：`config` → `core` → `api` → 各接入包（`cli` / `vite` / `webpack` / `vscode`）。

## 文档

规则明细、覆盖文件类型、插件选项、编辑器行为与 AI 工作流等完整说明见官网：<https://yangzw.vip>。

源码与问题反馈：<https://github.com/JowayYoung/codelint>。

## 开发

```bash
pnpm run init           # 安装依赖（pnpm i，并执行 prepare 安装 husky 钩子）
pnpm run build          # 构建全部包
pnpm run check          # 类型检查
pnpm test               # 单元测试
pnpm run lint           # 用 Codelint 校验并自动修复本仓库
pnpm run dev:website    # 启动官网开发服务器
pnpm run packext        # 打包 VS Code 插件
```

Node 版本要求 `>= 26.0.0`。完整脚本清单、目录结构、桶文件约定、跨包引用与依赖策略等开发约定见 [docs/development.md](./docs/development.md)。

## License

[MIT](./LICENSE)