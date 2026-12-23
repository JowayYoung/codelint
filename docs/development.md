# Codelint 开发约定

> README 只保留概览，实现与协作约定统一放这里。

## 术语与命名

对外文案统一用这套口径：

- **Codelint**：产品本身，正文写 `Codelint`；命令、包名、配置文件名与代码标识符保持小写
- **Lint**：整套能力 / 一次完整执行，即 `Check → Fix → Format`
- **Linter**：七个校验器之一
- **阶段**：只有 `Check`、`Fix`、`Format` 三个，不再把 `lint` 当阶段名

标准定义句：

```text
Codelint 是一个 Lint。将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖，一个 Lint 完成 Check、Fix、Format 三个校验工作。
```

散文里列举校验器按 `Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint、Prettier` 排序；代码里的 `LINTER_NAMES`、`LINTER_TEXT`、配置键与 `--help` 输出保持字母序，两者互不影响。标准定义句由 `packages/cli/test/terminology.test.ts` 固化。

## 环境要求

- **Node 版本**：`>= 26.0.0`（根 `package.json` 与各子包 `engines` 一致）
- **包管理**：pnpm（workspace 为 `packages/*`），依赖版本全部精确锁定，不带 `^` 与 `~`
- **VS Code 插件**：`engines.vscode` 要求 `^1.150.0`
- **安装依赖**：执行 `pnpm run init`（即 `pnpm i`；根 `prepare` 会运行 `build/prepare.ts`，存在 `.git` 时安装 husky 钩子）

## 常用脚本

根 `package.json` 的脚本：

| 命令 | 作用 |
| --- | --- |
| `pnpm run init` | 安装依赖（`pnpm i`） |
| `pnpm run build` | 清理 `dist` 后递归构建全部包 |
| `pnpm run check` | 递归执行各子包的 `check`（各子包内部为 `tsc --noEmit`，需先完成 `pnpm run build`） |
| `pnpm run test` | Vitest 全量测试（`vitest run`，按 `packages/*` 与 `test` 分项目） |
| `pnpm run lint` | 构建后用 Codelint 校验整个仓库并自动修复，最后再跑一次 `tsc --noEmit` |
| `pnpm run serve` | 启动官网开发服务器（`@yangzw/codelint-website` 的 `next dev`） |
| `pnpm run pack` | 打包 VS Code 插件（打包前自动重新生成图标），产物为 `packages/vscode/dist/codelint-<version>.vsix` |
| `pnpm run commit` | `git add -A` 后用 commitizen 交互式提交 |
| `pnpm run release` | 递归发布各包（`pnpm -r publish`）后打包并发布 VS Code 插件 |
| `pnpm run purge` | 清理各包 `dist`、缓存与 `node_modules` |

## 目录结构

```text
.
├── build/                 仓库级脚本（prepare.ts 安装 husky 钩子）
├── docs/                  开发约定
├── packages/
│   ├── api/        @yangzw/codelint-api      公开 API 收口 + 配置文件模板与部署（postinstall）
│   ├── cli/        @yangzw/codelint-cli      命令行入口，提供 codelint 命令
│   ├── config/     @yangzw/codelint-config   各 Linter 的内置预设与自定义 Eslint 规则
│   ├── core/       @yangzw/codelint-core     Lint 引擎：Check、Fix、Format
│   ├── skill/      @yangzw/codelint-skill    AI Skill 说明（仅 SKILL.md）
│   ├── vite/       @yangzw/codelint-vite     Vite 插件
│   ├── vscode/     @yangzw/codelint-vscode   VS Code 插件
│   ├── webpack/    @yangzw/codelint-webpack  webpack 插件
│   └── website/    @yangzw/codelint-website  官网（Next.js）
├── test/                  样例语料（fixtures）与全流程回归测试
├── codelint.config.ts      本仓库自身的 Codelint 配置
├── pnpm-workspace.yaml     workspace 与 pnpm 行为配置
├── tsconfig.json           根 TypeScript 配置（根级脚本、配置与 test，已排除 packages）
└── vitest.config.ts        Vitest 配置
```

每个包内部按职责拆成子目录（如 `core/src` 的 `base` / `libs` / `utils` / `langs`，`config/src` 的 `configs` / `rules`），统一以 `index.ts` 作为**桶文件（barrel）**对外暴露；轻量包（如 `vite`、`webpack`）直接以 `src/index.ts` 收口。`packages/vscode` 另有 `build/`（打包脚本 `packext.ts`、`genlogo.ts`）与 `public/`（图标资源）。

## 桶文件与引用约定

- **跨目录引用一律走桶文件**：如 `import { getLinterIgnores } from "../base"`，不写 `../base/files`
- **同目录内引用用相对路径**：如 `import { runEslint } from "./eslint"`，避免桶文件与被引用文件互相引用形成循环依赖
- **桶文件内部统一聚合导出**：普通模块用 `export * from "./xxx"`（见 `packages/core/src/libs/index.ts`）；纯类型模块用 `export type * from "./types"`（见 `packages/core/src/base/index.ts`）；默认导出模块用 `export { default as X } from "./xxx"`（见 `packages/config/src/index.ts`）
- **对外 API 由各包的 `src/index.ts` 统一收口**：只挑选需要公开的类型与函数，不整包透出

## 跨包引用

包之间的依赖在 `package.json` 里用 `workspace:*` 声明，安装依赖时 pnpm 即在 `node_modules/@yangzw/codelint-*` 建立指向 `packages/*` 的软链；各包 `package.json` 的 `exports` 再把子路径指向构建后的 `dist`：

- `@yangzw/codelint-config/names`：只放校验器名单与配置文件名（`LINTER_NAMES`、`CONFIG_NAMES`）这类纯数据，不加载任何预设，供 `postinstall` 这类轻量脚本引用
- `@yangzw/codelint-config/ignores`：忽略规则常量（`BUILTIN_IGNORES`、`DEFAULT_IGNORES`、`LOCK_IGNORES`）
- `@yangzw/codelint-core/langs`：各包文案（如 `LINTER_TEXT`、`CONFIG_TEXT`）
- `@yangzw/codelint-core/light` 与 `@yangzw/codelint-api/light`：轻量入口，只导出类型、文本工具（`findTrailingRegions`、`trimRegions`、`trimTrailingSpaces` 等）与文件归属判断，不加载 Eslint、Prettier 等重依赖；供 VS Code 插件主线程的诊断、行尾高亮、命令注册等使用

依赖方向为 `config` → `core` → `api` → `cli` / `vite` / `webpack` / `vscode`（`cli` 同时直接依赖 `core`）。

TypeScript 侧不再配置 `paths`，跨包引用一律按 Node 解析规则取各包 `dist` 的类型声明，因此**类型检查依赖已构建的产物**：新增或调整子路径时，先执行 `pnpm run build` 再执行 `pnpm run check`。

## 依赖装配（VS Code 插件）

VS Code 插件把依赖原样随扩展分发，因此插件里的运行时行为与 CLI 完全一致，不会出现「编辑器里过了、CI 里没过」。装配由 `packages/vscode/build/packext.ts` 完成：

1. 递归构建工作区（`pnpm -r --if-present run build`）
2. 用 `pnpm --config.node-linker=hoisted --filter @yangzw/codelint-vscode deploy --prod <临时目录>` 生成实体 `node_modules`
3. 把生成的 `node_modules` 移到 `dist/node_modules`
4. 改写插件清单：`name` 为 `codelint`、`displayName` 为 `Codelint`、`main` 为 `./dist/extension.js`，`workspace:*` 依赖替换为当前版本号，并移除 `files` / `private` / `scripts` / `devDependencies`（清单改写逻辑在 `packages/vscode/build/manifest.ts`，有对应单测）
5. 复制 `README.md`、`LICENSE` 与 `.vscodeignore`，用 `vsce package --no-dependencies`（或 `publish`）打包
6. 产物复制到 `packages/vscode/dist/codelint-<version>.vsix`

依赖放在入口文件旁边（`dist/node_modules`）而不是插件根目录，因为 `vsce` 收集文件时会硬排除根级的 `node_modules/**`。

## 依赖版本策略

仓库没有 `.npmrc`，pnpm 相关策略统一写在 `pnpm-workspace.yaml`：

- `saveExact: true`：新增依赖时默认写入精确版本，不带 `^` 与 `~`
- `overrides`：把 `eslint-plugin-react` 与 `eslint-plugin-sort-properties` 的 peer 依赖 `eslint` 钉到 `10`，避免 pnpm 额外装一份 Eslint 9
- `allowBuilds`：放行需要执行安装脚本的依赖——`esbuild`（供 tsup 使用）与 `@vscode/vsce-sign`（供 VSIX 签名使用）
- `injectWorkspacePackages: true`：workspace 包以注入方式联动
- `verifyDepsBeforeRun: false`：运行脚本前不校验依赖
- `minimumReleaseAgeExclude`：对 `webpack@5.114.1` 豁免最小发布年龄限制

## TypeScript 说明

- **TypeScript 版本**：`typescript-eslint@8.77.0` 的 peer 依赖要求 `typescript >= 4.8.4 < 6.1.0`，所以本项目锁的是 `typescript@6.0.3`，不使用 7.x
- **类型感知**：配置继承 `eslint-config-love@158`（其内置 `projectService` 类型感知规则）。`packages/core/src/utils/tsconfig.ts` 从校验根目录向上查找 `tsconfig.json`，并用 TypeScript API 解析它收录的文件；`packages/core/src/libs/eslint.ts` 对被 `tsconfig.json` 收录的文件使用 `typed` 模式，其余文件与找不到 `tsconfig.json` 的项目追加 `TypescriptEslint.configs.disableTypeChecked` 关闭类型感知规则。首次 `typed` 校验需要构建 TypeScript 程序，耗时较长，结果按 `cwd`、模式与 `fix` 开关缓存

## 忽略规则与文件归属

相关常量集中在 `packages/config/src/ignores.ts` 与 `packages/core/src/base/match.ts`、`files.ts`：

- `BUILTIN_IGNORES`：`.git`、`.next`、`coverage`、`dist`、`dist-vscode`、`node_modules`
- `LOCK_IGNORES`：各类 lockfile（`*.lock`、`package-lock.json`、`pnpm-lock.yaml`、`yarn.lock` 等）
- `DEFAULT_IGNORES`：各 Linter 的默认忽略（如 `jsonlint` 排除 `*.min.json`）
- 用户配置的 `ignores` 追加在内置规则之后：`getLinterIgnores` 按 `BUILTIN_IGNORES → LOCK_IGNORES → DEFAULT_IGNORES[linter] → 用户 ignores` 的顺序合并
- `LINTER_NAMES` 保持字母序（配置字段与 CLI 子命令按它生成）；实际执行顺序由 `LINTER_ORDER` 决定：`eslint → stylelint → markdownlint → jsonlint → yamllint → htmllint → prettier`，最后执行 `Format` 阶段兜底
- `getLinterNamesForFile` 按 `LINTER_ORDER` 过滤，返回该文件归属的校验器及其执行顺序（如 `.html` → `["eslint", "stylelint", "htmllint"]`），不是字母序
- `isPrettierScope` 要求文件不被任何其他 Linter 认领，因此 Prettier 只接管 `.json5`、`.graphql` 这类无人认领的格式文件，不会重复处理 `.json`、`.md`、`.html`
- 对外文档里只列代表性扩展名，全量名单在 `packages/core/src/base/match.ts` 的 `LINTER_EXTENSIONS`、`PRETTIER_EXTENSIONS`、`PRETTIER_FILENAMES`

## 样例语料

`test/fixtures/` 下是一套覆盖各校验器认领的全部文件类型的样例语料，`test/samples.test.ts` 把语料复制到临时目录跑完整流程，断言零问题、零重复改动：

- 语料本身写在「已经通过校验」的形态上，因此仓库自身的 `pnpm run lint` 不会改动它们；新增样例时先跑一遍 `npx codelint test/fixtures` 让工具自动修正，再提交
- `test/fixtures/tsconfig.json` 只收录 `*.ts`，用来给 Eslint 的类型感知模式提供入口；`tsconfig.json` 的 `exclude` 里排除了 `test/fixtures`，避免样例里的 JSX 因缺少 React 类型而报错
- 语料目录自带 `codelint.config.ts`，测试在临时目录里以它为配置，保证七个校验器全部开启