# Codelint 统一口径与命名整改计划

> 本文是执行方（另一个模型 / 开发者）的唯一口径来源。动手前先通读第 1～3 节（不可更改的契约），再按第 4、5 节清单逐项执行，最后按第 6 节验收。
> 所有「现状」均按仓库当前代码与文案核对过；行号是写本文时的行号，执行时以**当前文本内容**为准定位。

---

## 1. 背景与目标

仓库目前对外文案（README、官网、CLI 帮助、AI Skill、各包 description）存在多套说法，品牌名大小写混用，且 `Lint` / `Linter` / `lint` 在代码与文档里被同时当作「总称」「阶段」「单个校验器」使用。本次整改目标：

1. 对外建立**唯一**的主张、定义、流程、列举顺序与大小写口径，所有形态（官网、README、npm 包文案、CLI 帮助、Skill）同源。
2. 代码内部命名与口径对齐：`Lint` 只指整体，`Linter` 只指单个校验器，阶段只有 `Check / Fix / Format`。
3. 不动流水线结构、不动配置格式、不动命令与包名。

---

## 2. 统一口径定稿（不可更改）

### 2.1 主张

```text
Codelint — 给 AI 时代的代码立下规矩
```

### 2.2 定义（标准句，各形态引用时保持逐字一致）

```text
Codelint 是一个 Lint。将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖，一个 Lint 完成 Check、Fix、Format 三个校验工作。
```

### 2.3 流程

```text
Lint = Check → Fix → Format
```

- `Lint` 是**整套能力 / 一次完整执行**，不是阶段名。
- 阶段只有三个，名称固定为 `Check`、`Fix`、`Format`。
- 实现事实（写说明性文档时按此描述）：`Check` 与 `Fix` 在同一轮校验器 pass 内完成（每个校验器 runner 带 `fix` 开关，`fix: false` 时只查不修）；`Format` 是最后统一兜底清理行尾空格与末尾空行的阶段。

### 2.4 七件套列举顺序（仅用于对外文案）

```text
Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint、Prettier
```

- 内在逻辑：结构 → 样式 → 脚本 → 文档 → 数据 → 兜底。
- **只是文档列举顺序，不代表执行顺序，也不联动代码**：
  - 代码执行顺序保持 `LINTER_ORDER`（`eslint → stylelint → markdownlint → jsonlint → yamllint → htmllint → prettier`，末尾 `Format` 兜底）。
  - `html` 的执行顺序保持 `Eslint → Stylelint → Htmllint`。
  - `LINTER_NAMES`、`LINTER_EXTENSIONS`、`LINTER_TEXT`、配置模板键、配置键（JSON/TS 自动排序）保持**字母序**，不放宽也不重排。
- 适用规则：
  - 凡**散文式列举两个及以上校验器**（首句、特性、FAQ、Skill、描述句、终端演示文案），一律按上面的最终顺序；只出现其中一部分的**子集**，按该顺序中的相对先后排列（例：`Stylelint、Eslint、Prettier`）。
  - 以 `+` / `/` 连接的习惯搭配、与外部产品对比的组合（如「Eslint + Prettier」「`.eslintrc` / `.prettierrc`」）保持惯用写法，不套顺序。
  - **技术性对照表**（命令清单、配置键、`--help` 输出等由代码或字母序驱动的列表）保持**字母序**，与 `LINTER_NAMES` / `--help` 对齐。

### 2.5 品牌名大小写

| 场景 | 写法 | 例子 |
| --- | --- | --- |
| 正文叙述里的产品名（散文、标题、官网、标题标签、Skill 正文、插件 UI） | **`Codelint`** | 「Codelint 是一个 Lint」「装 Codelint 就自带…」 |
| npm 包名 | `codelint` / `@codelint/*` | `@codelint/api` |
| 命令与代码块中的可执行命令、参数 | `codelint` | `npx codelint`、`codelint init`、`` `codelint` `` |
| 配置文件名 | `codelint.config.ts` 等 | 保持小写 |
| 代码标识符 | 原样 | `runCodelint`、`CodelintConfig`、`CodelintResult` |
| VS Code 设置项、命令 ID、关键字（keywords） | 小写或既定值 | `codelint.enable`、`codelint` 关键词 |

判断法：**能复制执行的、作为标识符的，保持小写；用来称呼产品本身的，写 `Codelint`。**

### 2.6 四级名词契约（代码 + 文档通用）

| 层级 | 词 | 指什么 | 文档写法 | 代码命名 |
| --- | --- | --- | --- | --- |
| 产品名 | **Codelint** | 工具本身 | 正文 `Codelint`；包/命令小写 | `codelint` 包名、`Codelint*` 标识符 |
| 整体 | **Lint** | 整套能力 / 一次完整执行 = `Check → Fix → Format` | `Lint`（不再当阶段名） | `Lint*` / `Codelint*`（如 `runCodelint`、`CodelintResult`、`TextLintOptions`） |
| 零件 | **Linter** | 七个校验器之一（Eslint、Stylelint…） | `Linter`（大写开头）/ 中文「校验器」 | `Linter*` / `LINTER_*`；camelCase 标识符按既有写法（`linters` 选项、`linter?: LinterName` 字段） |
| 阶段 | **Check / Fix / Format** | Lint 内部仅有的三个阶段 | `Check`、`Fix`、`Format`（首次出现可中英并注） | 动词或 `run*` 函数；不再用 `lint*` 命名阶段或零件 |

中英对照：`Check` = 检查，`Fix` = 自动修复，`Format` = 格式化，`Linter` = 校验器，`Lint` 不翻译。四个术语在文档正文里一律**首字母大写**：`Codelint`、`Lint`、`Linter`、`Check / Fix / Format`（英文营销短句里的普通复数如 `seven linters` 按英文语法小写，不属术语正文）。

### 2.7 禁止项

- 禁止再把 `lint` 当作阶段名（包括 `lint → format → fix`、`Lint 阶段`、`lint 阶段`）。
- 禁止用 `lint*` 命名单个校验器的执行函数或 Format 阶段（`lintEslint`、`lintFormat` 等，见第 5 节改名表）。
- 禁止在正文叙事里用小写 `codelint` 指代产品；禁止在文档正文里用小写 `linter` 指代单个校验器（术语统一写 `Linter`；代码标识符 camelCase 不受影响）。
- 禁止把文案列举顺序改动带进 `LINTER_NAMES` / 配置键序 / `--help` 顺序 / `LINTER_ORDER`。
- 禁止改：命令名（`codelint lint` 等子命令）、包名、配置文件名、`codelint/*` 规则 id、`.eslintrc` 等外部文件名。

---

## 3. 已拍板决策记录

| 编号 | 决策 |
| --- | --- |
| D1 | 主张用「立下规矩」（不是「立规矩」） |
| D2 | 流程顺序为 `Check → Fix → Format`（Check、Fix、Format 三个动词原形，时间顺序与实现一致） |
| D3 | 列举顺序 `Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint、Prettier` 只作用于对外文案，不联动代码顺序 |
| D4 | 正文产品名统一 `Codelint`；命令、包、文件、标识符保持原样 |
| D5 | 单个校验器 runner 统一改名 `runXxx` / `runXxxText`（不再叫 `lintXxx`）；Format 阶段 runner 改名 `runFormat` |
| D6 | 直接彻底改名，**不留旧别名**；`@codelint/api` 的导出类型与函数随之更新，按破坏性变更处理（提交信息标注 `feat!:` 或 BREAKING CHANGE，写入发布说明） |
| D7 | 不改流水线结构：仍是「各校验器 pass（内含 Check + 就地 Fix，`fix` 开关）→ Format 兜底」 |
| D8 | 子集按最终顺序的相对先后排列；`+` / `/` 习惯搭配例外；技术性对照与代码生成列表保持字母序 |

---

## 4. 文档 / 文案改动清单

> 通用要求：只改文字，不改结构、样式、Tailwind class、代码示例逻辑。仓库自身 lint 使用 tab 缩进、双引号、无尾逗号、对象键按字母序排序（见第 6 节注意事项）。

### 4.1 `README.md`（已完成）

- 2026-12-20 已按统一口径**整篇重写为精简版**：只保留主张 / 定义、背景、安装、使用（含最小配置示例）、项目组成、文档链接、开发命令与 License；细节说明交给官网，开发约定移至 `docs/development.md`。原逐行改造清单作废。
- 重写后的 README 已遵守：品牌名 `Codelint` 大写、标准定义句、七件套新列举顺序（`Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint、Prettier`）、`Check → Fix → Format` 流程写法、术语 `Linter` 首字母大写；命令 / 包名 / 配置文件名 / 规则前缀保持小写。
- 附带修正：原 README 中 `pnpm run web:dev` 与实际脚本名不符，已改为 `pnpm run dev:website`。
- 复核时按第 6.3 节命令检查 README 即可；无需再按旧清单逐行改。

### 4.2 官网 `packages/website/src/`（已完成）

- 2026-12-20 已按下列表格改完；除表格列出的位置外，一并统一了同属官网文案口径的残留处：
  - `header.tsx` / `footer.tsx`：导航与页脚的品牌展示文字及 `alt` 改为 `Codelint`；页脚版权行 `© 2026 Codelint`，口号 `type · format · fix` 改为 `check · fix · format — in the loop.`
  - `cta.tsx`：「剩下的交给 Codelint」；`why.tsx` 图注「— Codelint 的设计前提」。
  - `coverage.tsx` 底部能力条：`Type 校验` → `Check 检查`（与新阶段名一致）。
  - `ticker.tsx` 的 `TOOLS` 与 `features.tsx` 的 `TOOLS` 改为最终列举顺序；`features.tsx` 中「七个工具 / 每个工具 / 启用工具」统一为「校验器」。
  - `loop.tsx`：SKILL 示例 `description` 与面板标题改 `Codelint`，标题「把 lint 塞进」→「把 Lint 塞进」。
  - `loop-console.tsx`：步骤条 `Codelint 校验`、窗口标题 `Codelint loop`、通过行改为 `Htmllint · Stylelint · Jsonlint · Yamllint 通过`。
  - `usage.tsx`：L8 / L20 采用下表建议写法。
- 保留：`keywords` 搜索词、`usage.tsx` 的 `SUBCOMMANDS`（命令枚举按字母序）、命令示例、`@codelint/*` 包名、`codelint.config`、规则 id、`fix-tabs.tsx` 示例代码。

`app/layout.tsx`

| 位置 | 现状 | 目标 |
| --- | --- | --- |
| L12 `TITLE` | `codelint — 给 AI 时代的代码立规矩` | `Codelint — 给 AI 时代的代码立下规矩` |
| L13 `DESCRIPTION` | `codelint 把 Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint、Htmllint 与 Prettier 收进同一个依赖。规则内置、自动修复、统一输出，让 AI 写完代码后自己校验并修复到通过。` | `Codelint 是一个 Lint：将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖，一个 Lint 完成 Check、Fix 和 Format。规则内置、自动修复、统一输出，让 AI 写完代码后自己校验并修复到通过。` |
| L27 `keywords` | `["codelint", …]` | 保留（搜索关键词，小写） |
| L30 openGraph `description` | 「七个校验器收进一个依赖，规则内置、自动修复、统一输出。让 AI 写完代码后自己跑完最后一公里。」 | 保留（「七个校验器」正确），可选用标准句前缀，不强求 |

`components/sections/hero.tsx`

| 位置 | 现状 | 目标 |
| --- | --- | --- |
| L24 徽标第一段 | 「给 AI 时代的代码规范层」 | 保留（副主张） |
| L26 徽标第二段 | `Lint · Format · Fix` | `Lint = Check → Fix → Format` |
| L7 `STATS` 第一项 | `{ label: "校验器合一", value: "7" }` | 保留 |
| L39 首屏正文 | `codelint 把 Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint、Htmllint 和 Prettier 收进同一个依赖。规则内置、自动修复、统一输出——让 AI 写完代码后，自己跑完最后一公里。` | `Codelint 是一个 Lint：将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖。规则内置、自动修复、统一输出——让 AI 写完代码后，自己跑完最后一公里。` |
| L65 | `one command · seven linters · zero config drift` | 保留（英文短句的普通复数，按英文语法小写，不套术语大写） |

`components/sections/features.tsx`

| 位置 | 现状 | 目标 |
| --- | --- | --- |
| L7 / L12 / L15–L19 / L24–L32 / L42–L72 / L90 | 配置示例、规则 id、`@codelint/*`、示例代码 | 一律不动（代码 / 标识符） |
| L47 | 「一条 codelint 命令跑全部校验器，也可以单跑某一个，或指定文件与目录。」 | 保留（这里 `codelint` 指命令，可写成「一条 `codelint` 命令跑全部校验器…」） |
| L86 | 「Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint、Htmllint、Prettier 以及它们的插件预设全部内置…」 | 七件套改最终顺序：`Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint、Prettier 以及它们的插件预设全部内置…` |
| L111 | 「Eslint、Stylelint、Prettier 的规则与格式化配置全部内置…」 | 子集相对顺序：`Stylelint、Eslint、Prettier 的规则与格式化配置全部内置…`；`.eslintrc / .prettierrc` 不动 |

`components/sections/faq.tsx`

| 位置 | 现状 | 目标 |
| --- | --- | --- |
| L7 | 「装 codelint 就自带 Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint、Htmllint、Prettier 以及它们的预设…」 | 「装 Codelint 就自带 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint、Prettier 以及它们的预设…」 |
| L8 | 「它和直接装 Eslint + Prettier 有什么区别？」 | 保留（`+` 习惯搭配例外） |
| L15 | 「…任何 Eslint、Stylelint、Prettier 配置，规则完全以 codelint 内置的为准。」 | 「…任何 Stylelint、Eslint、Prettier 配置，规则完全以 Codelint 内置的为准。」（子集相对顺序 + 品牌大写） |
| L19 | 「…统一运行 codelint，把剩余问题修到退出码为 0…」 | 保留 `codelint`（此处指命令） |
| L27 | 「所有校验器输出风格一致…」 | 保留 |

`components/sections/why.tsx`

| 位置 | 现状 | 目标 |
| --- | --- | --- |
| L9 | 「…codelint 把规则与预设全部内置…」 | 「…Codelint 把规则与预设全部内置…」 |
| L13 | 「配合 @codelint/skill…」 | 保留（包名） |

`components/sections/usage.tsx`

| 位置 | 现状 | 目标 |
| --- | --- | --- |
| L8 | 「安装即拥有七个校验器与一份默认配置…」 | 建议：「安装即拥有一个 Lint（七个校验器）与一份默认配置…」；至少保留现有表述（「七个校验器」不违反口径） |
| L20 | 「校验全部启用工具并自动修复回写…」 | 保留，或改为「跑完一个 Lint 的 Check、Fix 与 Format 并自动修复回写；也可以只跑一个…」 |
| L7 / L13 / L19 命令 | `npm i -D @codelint/cli` / `npx codelint init` / `npx codelint` | 不动 |

`components/sections/rules.tsx`

| 位置 | 现状 | 目标 |
| --- | --- | --- |
| L28–L63 `LINTERS` 数组 | 元素顺序 Eslint / Stylelint / Markdownlint / Jsonlint / Yamllint / Htmllint / Prettier | 仅**重排数组元素**为 Htmllint / Stylelint / Eslint / Markdownlint / Jsonlint / Yamllint / Prettier；`name`、`desc`、`items` 内容不变（这是 UI 文案数据，不是校验器枚举） |
| L60 | `…最终所有文件由 Format 阶段统一清理…` | 保留 |

`components/widgets/loop-console.tsx`

| 位置 | 现状 | 目标 |
| --- | --- | --- |
| L118 | 「正在运行 7 个校验器…」 | 保留 |
| L123 | `✔ Stylelint · Jsonlint · Yamllint · Htmllint 通过` | `✔ Htmllint · Stylelint · Jsonlint · Yamllint 通过`（相对顺序） |
| L122 | `✔ Eslint 已自动修复 6 处` | 保留 |

`components/sections/footer.tsx` L25（「一个包收齐七个校验器…」）与 `loop.tsx` L13（`node_modules/.bin/codelint`）：均保留。

### 4.3 AI Skill `packages/skill/SKILL.md`（已完成）

- 2026-12-20 已按下表改完：description 产品名 `Codelint`（触发词 `codelint` 保留小写）、L6 标题、L8 标准定义、L10 流程改 `Check → Fix → 手动改剩下的 → 再 Check`、L31 命令枚举改字母序、L70 执行顺序订正为「先过 Eslint 与 Stylelint，最后再由 Htmllint 格式化」。
- 顺手订正：L35「按上表顺序」→「按上述顺序」（原文并无表格）；L41「该工具不运行」→「该校验器不运行」。
- 未动：frontmatter `name: codelint`、命令示例、`codelint/*` 规则名、包名与文件名。

原改造对照表（留档）：

| 位置 | 现状 | 目标 |
| --- | --- | --- |
| frontmatter `name` | `codelint` | 保留（技能标识符） |
| L3 `description` | 「用 codelint 校验并自动修复前端代码的格式与规范。只要项目里用了 codelint（安装了依赖或装了 VS Code 扩展 Codelint）…用户提到 codelint、代码规范、lint、格式化、检查代码时也要用。」 | 「用 Codelint 校验并自动修复前端代码的格式与规范。只要项目里用了 Codelint（安装了依赖或装了 VS Code 扩展 Codelint），在本次会话的代码全部写完、结束任务或提交代码之前，都应该用本 skill 跑一遍校验并把问题修到通过；用户提到 codelint、代码规范、lint、格式化、检查代码时也要用。」（触发词 `codelint` 保持小写，保证检索命中） |
| L6 | `# codelint` | `# Codelint` |
| L8 | 「codelint 是一个零配置的代码校验工具，内部整合了 Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint、Htmllint 与 Prettier…」 | 「Codelint 是一个 Lint：将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖，规则全部写死在包里，用户只通过根目录的 `codelint.config.ts` 控制各校验器开关与忽略路径。」 |
| L10 | 「**校验 → 自动修复 → 手动改剩下的 → 再校验**」 | 「**Check → Fix → 手动改剩下的 → 再 Check**」（或首次加中文注释） |
| L31 | `codelint <eslint\|stylelint\|markdownlint\|jsonlint\|yamllint\|htmllint\|prettier>` | 命令参数枚举改为与 `--help` 一致的字母序：`codelint <eslint\|htmllint\|jsonlint\|markdownlint\|prettier\|stylelint\|yamllint>` |
| L41 / L50 / L103 | 「七个校验器全部启用」「最后 Format 阶段兜底」「各校验器 ignores…」 | 保留 |
| L70 | 「先过 stylelint / eslint，最后再由 htmllint 格式化」 | 与实际执行顺序（`html`：Eslint → Stylelint → Htmllint）不符，改为：「先过 Eslint 与 Stylelint，最后再由 Htmllint 格式化」 |
| L25 / L38 / L49 等命令示例 | `node_modules/.bin/codelint …`、`codelint init` | 不动 |

### 4.4 CLI 与输出文案（已完成）

- 2026-12-20 已改 `packages/cli/src/langs/index.ts` 的 `CMD_TEXT.desc` 为标准定义句；其余 `CMD_TEXT` / `INIT_TEXT` / `ACTION_TEXT` / `LINT_TEXT` 与核心输出文案核对后无需改动。

| 位置 | 现状 | 目标 |
| --- | --- | --- |
| `packages/cli/src/langs/index.ts` L43 `CMD_TEXT.desc` | `${redBright("codelint")} 一个整合 Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint、Htmllint、Prettier 的一站式前端代码校验工具\n作者 …` | `${redBright("Codelint")} 是一个 Lint：将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖，一个 Lint 完成 Check、Fix 和 Format\n作者 …` |
| `packages/cli/src/langs/index.ts` `CMD_TEXT.cmd` / `version` / `INIT_TEXT` / `ACTION_TEXT` | `codelint`、`codelint.config.ts`、`codelint init`、`运行所有启用的校验器` | 保留（命令 / 标识符 / 中文通称正确） |
| `packages/cli/src/program.ts` 子命令 `lint` | 运行全部校验器 | 保留（`lint` 子命令 = 运行整个 Lint，符合口径） |
| `packages/core/src/langs/index.ts` `LINTER_TEXT` | 键按字母序，含 `format: "Format"` | 保留（键序不可改；`Format` 为阶段标题，正确） |
| `packages/core/src/base/reporter.ts` | `✔ ${title} 通过`、`✔ 校验通过，未发现问题` 等 | 保留 |
| `packages/core/src/libs/*.ts` 的 `LinterReport.name` 含 `"format"` | — | 保留 |

### 4.5 各包 `package.json`

- `packages/*/package.json` 的 `description`（`Codelint Core`、`Codelint CLI`、`Codelint API`、`Codelint Config`、`Codelint Skill`、`Codelint Vite Plugin`、`Codelint Webpack Plugin`、`Codelint VSCode Extension`、`Codelint Website`）与根 `description: "Codelint"`：**已符合，不改**。
- `packages/vscode/package.json` 的 `displayName: "Codelint"`、`category: "Codelint"`、`title: "修复当前文件"`（与 category 组合显示为 `Codelint: 修复当前文件`）、设置项键 `codelint.*`：**保留**（前者是品牌文案，后者是标识符）。
- 根 `keywords` 保留（小写搜索词）。

### 4.6 其余子包文案核查（已完成，2026-12-20）

已逐包检查 `api` / `cli` / `config` / `core` / `vite` / `vscode` / `webpack` / `website` 全部用户可见文案（`package.json` 字段、提示日志、诊断消息、源码注释与静态资源元信息）：

| 包 | 位置 | 修改 | 说明 |
| --- | --- | --- | --- |
| `vscode` | `src/index.ts` L13–L14 | `codelint：未发现可修复的问题` / `codelint：已禁用，请在设置中开启` → `Codelint：…` | 状态栏提示属产品文案；`FIX_ACTION_TITLE` 原本已是 `Codelint：…` |
| `api` | `scripts/postinstall.mjs` L15/L16/L18 | `[codelint] 已生成配置文件…` / `[codelint] 已存在配置文件…` / `[codelint] 生成配置文件失败…` → `[Codelint] …` | 安装脚本用户可见日志前缀 |
| `vscode`、`website` | `public/logo.svg`、`public/logo-dark.svg` | 注释「codelint 标识」、`aria-label`、`<title>` → `Codelint` | 四份 SVG 的元信息；不改图形、不重生成 PNG |
| `vite` / `webpack` | `src/index.ts` | 无改动 | 报错与警告原本已是 `Codelint 发现/校验失败…` |
| `core` | `src/langs/index.ts`、`src/base/reporter.ts`、`src/utils/*` | 无改动 | 提示里的小写 `codelint.config.ts` / `codelint init` 是文件名与命令；中文「校验」为通用动词 |
| `config` | `src/rules/*`、`src/configs/*` | 无改动 | 规则描述与诊断消息为中文规则说明，不含品牌或流程口径；`eslint-plugin-codelint`、变量 `codelint` 为标识符 |
| `cli` | `src/langs/index.ts`、`src/program.ts` | 仅 `CMD_TEXT.desc`（见 4.4） | 其余选项/子命令说明与输出文案无旧口径 |
| 全部包 | `package.json` | 无改动 | `description` / `displayName` / `category` 均为 `Codelint …`；`keywords` 保持小写搜索词；`codelint.*` 设置键与 `command` ID 保持小写标识符 |

- 代码命名（`LintContext` / `LintResult` / `lintFormat` / `lintXxx`、内部变量 `codelint` 等）不在本节范围，仍按第 5 节执行。

---

## 5. 代码命名改动清单（已完成，2026-12-20）

### 5.1 改名映射表（已逐一执行完毕）

> 原则：`Lint` = 整体，`Linter` = 单个校验器，阶段 = `Check / Fix / Format`。`run*` 表示「用某个 Linter 跑一轮」或「跑某个阶段」，函数内部包含 check + 就地 fix（由 `fix` 开关控制），因此不叫 `check*`。

| 现名 | 新名 | 定义文件 | 其他引用文件 |
| --- | --- | --- | --- |
| `LintContext` | `LinterContext` | `packages/core/src/base/types.ts` | `core/src/libs/{eslint,stylelint,markdownlint,jsonlint,yamllint,htmllint,prettier,format,run}.ts`、`core/src/index.ts`、`api/src/index.ts` |
| `LintResult` | `LinterResult` | `packages/core/src/base/types.ts` | 同上各 libs、`core/src/index.ts`、`api/src/index.ts`、`core/src/base/reporter.ts`、`cli/src/export.ts`、`core/test/reporter.test.ts`（**注意**：`config/test/rules.test.ts` 里的 `ESLint.LintResult` 是 Eslint 包自带的类型名，不要替换） |
| `lintEslint` / `lintEslintText` | `runEslint` / `runEslintText` | `core/src/libs/eslint.ts` | `libs/run.ts`、`libs/text.ts`、`core/test/linters.test.ts` |
| `lintStylelint` / `lintStylelintText` | `runStylelint` / `runStylelintText` | `core/src/libs/stylelint.ts` | `libs/run.ts`、`libs/text.ts`、`core/test/linters.test.ts` |
| `lintMarkdownlint` / `lintMarkdownlintText` | `runMarkdownlint` / `runMarkdownlintText` | `core/src/libs/markdownlint.ts` | `libs/run.ts`、`libs/text.ts`、`core/test/linters.test.ts` |
| `lintJsonlint` / `lintJsonlintText` | `runJsonlint` / `runJsonlintText` | `core/src/libs/jsonlint.ts` | `libs/run.ts`、`libs/text.ts`、`core/test/lint.test.ts` |
| `lintYamllint` / `lintYamllintText` | `runYamllint` / `runYamllintText` | `core/src/libs/yamllint.ts` | `libs/run.ts`、`libs/text.ts`、`core/test/lint.test.ts` |
| `lintHtml` / `lintHtmlText` | `runHtml` / `runHtmlText` | `core/src/libs/htmllint.ts` | `libs/run.ts`、`libs/text.ts`、`core/test/htmllint.test.ts` |
| `lintPrettier` / `lintPrettierText` | `runPrettier` / `runPrettierText` | `core/src/libs/prettier.ts` | `libs/run.ts`、`libs/text.ts`、`core/test/prettier.test.ts` |
| `lintFormat` | `runFormat` | `core/src/libs/format.ts` | `libs/run.ts`、`core/src/index.ts`、`api/src/index.ts` |
| `lintContents`（内部函数） | `runContents`（可选，内部私有） | `core/src/libs/markdownlint.ts` | 仅同文件 |
| `MarkdownLintConfig`（内部接口） | `MarkdownLinterConfig` | `core/src/libs/markdownlint.ts` | 仅同文件 |

同步更新 `libs/run.ts` / `libs/text.ts` 的映射表（`LINTER_RUNNERS` / `TEXT_RUNNERS`）与类型注释；文件仍为 `eslint.ts`、`stylelint.ts`、`htmllint.ts`、`format.ts` 等原名，**不改文件名**。

**执行结果（2026-12-20）**：上表全部改名已完成，共 20 个文件。改名后按仓库自身的 import / export 排序规则重排了成员顺序（`LinterContext, LinterResult, LintProblem, …`；`clearEslintCache, runCodelint, runCodelintText, runFormat, runLinters`），并同步测试文件里的 `describe` 名称。`markdownlint.ts` 内部私有函数 `lintContents` 已改为 `runContents`；内部接口 `MarkdownLintConfig` 已改为 `MarkdownLinterConfig`（零件层一律 `Linter*`）；同文件的 `lintErrors` 是对第三方 `markdownlint` 的 `lint()` 的薄封装，按 5.2「第三方 API 名字不要动」保留原名。`pnpm run check`、`pnpm test`（24 文件 / 265 用例）与 `pnpm run lint` 全部通过，改动前后无新增 lint 告警。

补充说明：`packages/core/src/libs/eslint.ts:50` 与 `text.ts:90,95` 上原有的 4 条类型感知告警（`prefer-optional-chain` / `await-thenable` / `promise-function-async` / `only-throw-error`）当时之所以不报，是因为根 `tsconfig.json` 的 `exclude` 含有 `packages`，CLI 对 `packages/` 下的文件走 untyped 模式，类型感知规则不生效。该问题已于 `d11b2cc` 修复（改为按被校验文件就近解析 tsconfig），这 4 条连同其余 12 条同类问题一并修掉。

### 5.2 明确**保留不改**的名字（避免过度整改）

| 名字 | 原因 |
| --- | --- |
| `LintProblem`、`LintSeverity` | 属于整体输出模型的问题项与级别；单个问题由某个 Linter 报出，字段仍是 `linter?: LinterName`。保留可减少对外 API 震动；如执行方坚持「零件层一律 Linter*」，改名为 `LinterProblem` / `LinterSeverity` 亦可接受，但必须与本节 D6 的对外导出同步一次性完成 |
| `TextLintOptions`、`TextLintResult` | 文本级整体入口（对应 `runCodelintText`），`Lint` 指整体 |
| `CodelintConfig`、`CodelintLinterConfig`、`CodelintResult`、`ResolvedCodelintConfig`、`ResolvedLinterConfig`、`RunCodelintOptions`、`runCodelint`、`runCodelintText`、`defaultCodelintConfig`、`codelintPlugin` | 整体 / 配置层，命名正确 |
| `LinterName`、`LinterReport`、`runLinters`、`linters` 选项、`getLinterNamesForFile`、`isLinterFile`、`reportLinter` | 零件层，命名正确 |
| `LINTER_NAMES`、`LINTER_ORDER`、`LINTER_EXTENSIONS`、`LINTER_TEXT`、`LINTER_RUNNERS` | 零件层常量；**保持字母序与现有键序** |
| `lintOnBuild`、`lintOnDev`、`lintOnChange`、`lintDelay`、`lintBuild`、`lintDev`、`LINT_DELAY` | 触发整体 Lint 的开关 / 延迟配置（`lintBuild` / `lintDev` 是 webpack 插件里的内部函数），`lint` 指整体动作，正确 |
| VS Code `LintClient`、`LintRequest`、`LintResponse`、`lintDocument`、`worker.ts` 内 `lint()`、`prewarm()` | 整体请求协议与一次完整 Lint，正确 |
| 第三方 API 名字（不要动）：`eslint.lintFiles` / `eslint.lintText`、`markdownlint` 的 `LintError`（`core/src/libs/markdownlint.ts` 里 import 的类型）、`ESLint.LintResult` | 属于依赖包自身的接口与类型名，不是本仓库命名 |
| 测试文件内的 `LINTERS` 测试 Fixture 数组 | 字母序名单，保留 |
| CLI 子命令 `codelint lint` | 运行整个 Lint，语义正确，保留 |

### 5.3 对外 API 与导出

- `packages/core/src/index.ts`、`packages/api/src/index.ts` 的导出名单更新：`LintContext` → `LinterContext`，`LintResult` → `LinterResult`；`lintFormat` → `runFormat`。
- `packages/api/src/light.ts`、`packages/core/src/light.ts` 若引用 `LintProblem` / `LintSeverity`：保留原名，不用改。
- `packages/cli/src/export.ts` 若引用 `LintResult`：随改名更新。
- README 已重写为精简版，配置示例只用到 `CodelintConfig`，不含将被改名的旧类型；全文检索确认没有旧名出现在 `README.md` 与 `docs/` 的口径说明里（本计划文档自身列出的旧名清单除外）。
- 这是破坏性变更（D6）：不留别名；提交信息按仓库 commit 规范标注 `feat!:` 或正文写 `BREAKING CHANGE:`，说明 `@codelint/api` 导出的 `LintContext` / `LintResult` / `lintFormat` 更名，以及 `lintEslint` 等内部 runner 更名。

### 5.4 不动的实现

- 流水线结构（`runCodelint` 的 `LINTER_ORDER` 顺序 + 末尾 `lintFormat` 报告）保持不变；**只改名字不改流程**。
- `LINTER_NAMES`（字母序）、配置模板（`packages/api/src/templates.ts` 按 `LINTER_NAMES` 生成）、`codelint.config.*` 文件名、规则 id `codelint/*`、CLI 子命令注册逻辑均不改。
- 配置文件名后来收敛为四种（`codelint.config.ts` / `.js` / `.json` / `.yaml`），生成侧（`packages/api/src/templates.ts` 的 `FILE_NAMES`）与识别侧（`packages/config/src/names.ts` 的 `CONFIG_NAMES`）保持一致。
- 不做 `check*` / `fix*` 阶段函数拆分（D7）。

---

## 6. 执行要求与验收

### 6.1 仓库自身约束（容易踩）

- 本仓库用自身的 lint 规则：tab 缩进、双引号、分号、无尾逗号、import / export 排序、对象键升序、函数体不留空行、无注释（`codelint/no-comments`）。改完源码不要手写注释，也不要手工调空白，交给 `pnpm run lint`。
- 对象字面量、接口字段、导出名单按字母序排列；`LINTER_NAMES`、`LINTER_TEXT` 等数组 / 对象键**不可**按文案顺序重排。
- 官网组件只改字符串字面量，不动 JSX 结构与 className。
- 改完后检查 `git diff`，确认没有因为 lint 自动修复而夹带无关改动。

### 6.2 必须执行的命令（全部通过才算完成）

```bash
pnpm run check          # tsc --noEmit + 各包类型检查
pnpm test               # vitest 全量
pnpm run lint           # 用 Codelint 自身校验并自动修复仓库
```

若官网需要额外校验，运行 `pnpm --filter @codelint/website run build`（或 `pnpm run dev:website` 目视检查首屏与各 section 文案）。

### 6.3 复核命令（应无命中）

```bash
# 1. 不再有旧的流程写法
grep -rn --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.next --exclude=pnpm-lock.yaml -E "lint → format → fix|Lint · Format · Fix|Lint 阶段|lint 阶段" README.md packages

# 2. 旧的错误命名已清零（排除 Eslint 包自带的 ESLint.LintResult 类型名）
grep -rn --exclude-dir=node_modules --exclude-dir=dist --include=*.ts --include=*.tsx -E "\b(LintContext|LintResult|lintFormat|lintEslint|lintEslintText|lintStylelint|lintStylelintText|lintMarkdownlint|lintMarkdownlintText|lintJsonlint|lintJsonlintText|lintYamllint|lintYamllintText|lintHtml|lintHtmlText|lintPrettier|lintPrettierText)\b" packages | grep -v "ESLint\.LintResult"

# 3. 旧的七件套顺序不再出现在散文里（技术对照 / 代码生成清单除外，人工确认）
grep -rn --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.next -E "Eslint、Stylelint|Eslint, Stylelint" README.md packages/skill packages/website/src packages/cli/src

# 4. 品牌名核查：正文叙事不应再出现小写 codelint 指代产品（命令、包名、文件名、反引号代码片段除外）
grep -rn --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.next "codelint" README.md packages/skill/SKILL.md packages/website/src | grep -v "@codelint" | grep -v "codelint.config" | grep -v "\`codelint" | grep -v "codelint/\*" | grep -v "npx codelint" | grep -v "node_modules/.bin/codelint"
```

人工复核清单：

- [x] 标准定义句在 README、官网 `DESCRIPTION`、hero 正文、CLI `--help`、Skill 首段逐字一致（允许尾部接各自补充句）。（2026-12-21 复核：原先 README / Skill / hero / `DESCRIPTION` 写成「Codelint 是一个 Linter」、CLI 另用「一个 Lint：… Check、Fix 和 Format」，与 2.2 标准句不一致；已全部统一为 2.2 原文，并加 `packages/cli/test/terminology.test.ts` 固化）
- [x] 流程写法只有 `Lint = Check → Fix → Format` / `Check → Fix → Format`，无 `lint → format → fix`。（2026-12-21 复核：6.3 第 1 条 grep 无命中）
- [x] 七件套散列举处均为 `Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint、Prettier`；`--help` / 命令表 / 配置示例仍字母序。（2026-12-21 复核：README / Skill / 官网 / CLI 的七件套与子集列举顺序均正确，`--help` 子命令与配置示例为字母序）
- [x] 文档正文术语大小写统一：`Codelint`、`Lint`、`Linter`、`Check / Fix / Format` 首字母大写；英文营销短句里的普通复数（`seven linters`）除外；命令、包名、配置文件名、标识符小写不变。（2026-12-21 复核：官网 `coverage.tsx` 路线图里的小写「lint 规则」已改为「Lint 规则」；其余小写命中均为命令名、包名、标识符、URL 与 SEO 关键词等计划允许的例外）
- [x] 代码中 `Lint*` 只剩整体层（`LintProblem`、`LintSeverity`、`TextLint*`、`lintOn*` 等），零件层一律 `Linter*`，Format 阶段 runner 为 `runFormat`。（2026-12-20 复核通过）

### 6.4 待办清单（供执行方勾选）

**A. 文档文案**

- [x] ~~README.md 逐行改造~~ 已整篇重写为精简版（2026-12-20），沿用现行统一口径；按 6.3 复核命令检查即可
- [x] 官网 `layout.tsx`：TITLE / DESCRIPTION（2026-12-20 已完成，见 4.2）
- [x] 官网 `hero.tsx`：徽标流程短语、首屏正文
- [x] 官网 `features.tsx`：七件套句、子集句
- [x] 官网 `faq.tsx`：L7 / L15
- [x] 官网 `why.tsx`：L9
- [x] 官网 `usage.tsx`：L8 / L20（建议项）
- [x] 官网 `rules.tsx`：`LINTERS` 数组重排
- [x] 官网 `loop-console.tsx`：L123 列举顺序
- [x] `packages/skill/SKILL.md`：frontmatter description、L6 标题、L8 定义、L10 流程、L31 命令枚举字母序、L70 执行顺序订正（2026-12-20 已完成，见 4.3）
- [x] `packages/cli/src/langs/index.ts`：`CMD_TEXT.desc`（2026-12-20 已完成，见 4.4）

**B. 代码命名（2026-12-20 已完成，见 5.1 执行结果）**

- [x] `core/src/base/types.ts`：`LintContext` → `LinterContext`、`LintResult` → `LinterResult`
- [x] `core/src/libs/` 7 个校验器 runner：`lintXxx` / `lintXxxText` → `runXxx` / `runXxxText`
- [x] `core/src/libs/format.ts`：`lintFormat` → `runFormat`
- [x] `core/src/libs/run.ts`、`text.ts` 内引用与 runner 映射表
- [x] `core/src/index.ts`、`api/src/index.ts` 导出名单
- [x] `core/src/base/reporter.ts`、`cli/src/export.ts`、各测试文件中的旧名引用
- [x] 全仓 grep 确认 6.3 第 2 条无命中（仅剩第三方 `LintResult as StylelintResult` 与 `EslintType.LintResult`）

**C. 验证与提交**

- [x] `pnpm run check` 通过（2026-12-20）
- [x] `pnpm test` 通过，24 文件 / 265 用例（2026-12-20）
- [x] `pnpm run lint` 通过且无夹带无关改动（2026-12-20）—— 本机 Node 已升级到 v26.14.0，满足 `>=26.0.0`，CLI 可正常运行；全量校验 8 个阶段全部通过且「未发现问题」，连续两次运行的 `git diff` 完全一致（说明自动修复未夹带无关改动），第二次运行报 0 处修复
- [x] 官网构建通过（2026-12-20）：`pnpm --filter @codelint/website run build` 编译成功并完成静态预渲染（本轮未触碰官网文件）
- [x] `git diff` 人工复核：仅 20 个文件、全部为命名与排序，无实现改动
- [x] 提交信息按 `feat!:` / `BREAKING CHANGE:` 说明导出 API 更名与内部 runner 更名（仓库无 CHANGELOG 与 `.github` 目录，发布说明随提交信息与 GitHub Release 描述记录）