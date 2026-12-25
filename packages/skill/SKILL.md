---
name: codelint
description: 用 Codelint 校验并自动修复前端代码的格式与规范。只要项目里用了 Codelint（安装了依赖或装了 VS Code 扩展 Codelint），在本次会话的代码全部写完、结束任务或提交代码之前，都应该用本 skill 跑一遍校验并把问题修到通过；用户提到 codelint、代码规范、lint、格式化、检查代码时也要用。
---

# Codelint

**Codelint** 是一个 Lint。将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖，一个 Lint 完成 Check、Fix、Format 三个校验工作。规则内置、自动修复、统一输出，让 AI 写完代码后，自己跑完最后一公里。

规则全部写死在包里，用户只通过根目录的 `codelint.config.ts` 控制各校验器开关与忽略路径。

把它当作写完代码后的强制反馈环节：**Check → Fix → 手动改剩下的 → 再 Check**，直到通过再结束任务。不要把格式化工作留给用户，也不要凭记忆猜格式。

## 什么时候用

- **本次会话要写的代码全部写完**（所有文件都创建或修改完毕后），准备告诉用户"已完成"之前
- 用户要求检查代码、统一格式、准备提交
- 修完一轮问题后，再次确认结果

**不要每生成或修改一个文件就执行一次。** 先按下面的内置风格把本次会话的所有改动都写，到收尾节点再一次性运行校验；只有后续又改了代码才需要补跑。这样能明显减少调用次数和等待时间。

## 怎么调用

优先使用项目本地的 CLI，不要用 `npx`：

```bash
node_modules/.bin/codelint -p <改动过的文件或目录...>
```

- 项目里没有安装依赖时，先问用户要不要 `npm i -D @yangzw/codelint-api`（同时提供 API 与配置文件模板）；需要命令行时再装 `npm i -D @yangzw/codelint-cli`。只有 VS Code 扩展没有本地依赖时无法走命令行，提示用户在编辑器里保存或执行「Codelint: 修复当前文件」。
- 不传路径时校验整个项目。收尾时一次性传入本次会话改动的所有文件即可，不必逐文件调用；类型感知 Eslint 首次运行需要构建 TypeScript 程序，较慢，范围越小越快。需要全量兜底时再跑一次全项目。
- 常用选项：`-p` 关闭彩色输出（解析输出时始终加上）、`-q` 只输出汇总、`-r <dir>` 指定项目根目录、`-c <file>` 指定配置文件。
- 只跑某个校验器：`codelint <eslint|htmllint|jsonlint|markdownlint|prettier|stylelint|yamllint> [files...]`。

### 配置文件

配置文件从当前目录逐级向上查找，支持 `codelint.config.ts`、`.js`、`.json`、`.yaml` 四种格式，按上述顺序取第一个命中的。没找到时 CLI 会直接报错，此时先执行：

```bash
node_modules/.bin/codelint init
```

会生成一份七个校验器全部启用的默认配置（已有配置不会被覆盖）。段落缺失表示该校验器不运行；`enable: false` 关闭；`ignores` 是追加在内置忽略规则之后的 gitignore 风格规则。

装 `@yangzw/codelint-api` 时会自动在项目根生成一份配置文件（按项目类型选 `.ts` / `.js` / `.json` / `.yaml`）；用 pnpm 时需要在 `pnpm-workspace.yaml` 里放行它的安装脚本才会触发：`allowBuilds: { "@yangzw/codelint-api": true }`。

**不要通过关闭校验器、往 `ignores` 里加路径或写 `eslint-disable` 注释来让报错消失**——这个工具的意义就是统一强制这些标准，问题应该改代码解决。

## 核心循环

1. 运行 `node_modules/.bin/codelint -p <改动文件>`。
2. 运行时会把**可自动修复的问题就地改好并写回磁盘**：import / export 排序与聚合、缩进引号分号等格式、函数体内空行、注释移除、CSS 属性排序、JSON 与 YAML 键排序和缩进、HTML 缩进与未闭合标签校验、Markdown 末尾空行、其他文件交给 Prettier 格式化或仅去掉末尾空行；最后 Format 阶段兜底清理所有文件的行尾空格与末尾空行（Markdown 保留正文行尾两空格的硬换行，文件末尾空白仍会清理）。命令输出的 `problems` 是自动修复**之后**仍然剩余的，`已自动修复 N 处` 表示产生了多少次文件修复。带注释的 JSON / YAML 只做格式化，不会重排字段。
3. 逐条修复剩余问题：error 必须清零，warning 也尽量处理干净。改完重新运行上一步命令。
4. 直到命令输出 `校验通过，未发现问题` 且退出码为 `0`。

退出码：`0` 表示没有 error（可能仍有 warning），`1` 表示有 error 或者配置 / 运行出错（输出里会给出原因）。结束任务前必须以退出码为 `0` 为准。

## 写代码时直接遵守的风格

提前按这些写，能显著减少往返。工具会自动修，但不要依赖它兜底：

- 缩进用 tab，字符串用双引号，语句结尾带分号，对象和数组不写尾逗号
- 对象键按字母升序
- import 分组排序，命名成员按绑定名（`a as b` 取 `b`）分 PascalCase → camelCase → UPPER_SNAKE 分段并按字母升序；类型导入用 `import type`，混合的 `type` 成员拆成独立语句；只有副作用样式导入（`.css` / `.scss` 之类）放最后，其他副作用导入按路径排在内部值那一组
- 只有一个导出时直接写在声明上（`export function` / `export class` / `export const`）；有 2 个及以上导出时统一把 `export` 放到文件末尾：先 `export type { ... }` 再 `export { ... }`，内联 `type` 成员拆到 `export type`；成员按导出名（`a as b` 取 `b`）分 PascalCase → camelCase → UPPER_SNAKE 分段并按字母升序
- 函数、箭头函数、方法体内不写空行
- **代码里不写行注释和块注释**（只有 `///` 三斜线指令会保留），写了会被直接删掉。需要解释的东西写在最终回复里，不要写成代码注释
- CSS / SCSS 遵循 stylelint 标准与属性排序；`rpx` 单位可用
- JSON：键升序、tab 缩进、对象与数组展开，数字与字符串保留原始写法；含注释的 JSON 只做格式化，不重排字段；`package.json` 始终不重排字段
- YAML：键升序（序列顺序不变）、2 空格缩进；含注释或锚点 / 别名 / 合并键的 YAML 保持原顺序
- Markdown：遵循 markdownlint 默认规则，文件末尾不留空行
- HTML：tab 缩进、按标签层级展开、清理空行、内联元素保持同一行、标签必须闭合且不能有多余结束标签；先过 Eslint 与 Stylelint，最后再由 Htmllint 格式化
- 其余文件（如 json5、graphql、handlebars、mdx 等）：交给 Prettier 格式化并去掉末尾空行；Prettier 不支持的文件只去掉末尾空行
- 所有文件末尾都不保留行尾空格与末尾空行（Format 阶段统一兜底，含 txt / text / log；Markdown 保留行尾两空格的硬换行）；读文件时剥掉 UTF-8 BOM、行尾统一成 LF，写回时不再带 BOM

## 解读输出

问题按文件分组，每个问题一行：

```text
src/main.ts
  12:5   error   Unexpected var, use let or const instead   no-var
```

依次是 `行:列`、级别（error / warning）、信息、规则名。规则名以 `codelint/` 开头的是本工具内置规则（`codelint/sort-imports`、`codelint/sort-exports`、`codelint/aggregate-exports`、`codelint/no-blank-lines-in-function`、`codelint/no-comments`）。自动修复可能已经改动了文件内容，所以手动修改前先重新跑一次拿到最新的行列号，不要拿旧位置硬套。

不要手工去改格式类问题（排序、缩进、空行、注释），再次运行工具让它自己修；手动修改只针对自动修复处理不了的语义或结构问题。

## 程序化调用

在 Node 项目里也可以直接调用 API，行为与 CLI 一致：

```ts
import { runCodelint, runCodelintText } from "@yangzw/codelint-api";
```

- `runCodelint({ cwd, files, linters, configPath })` 返回 `{ errorCount, warningCount, fixedCount, problems }`，同样会就地修复并写回磁盘。
- `runCodelintText({ cwd, filePath, text })` 对一段内存文本校验，返回 `{ content, fixed, needsFix, problems }`，不改磁盘，适合校验尚未写入文件的内容。

不要单独 import 包里的 Eslint / Stylelint 配置另起一套校验。

## 常见坑

- 配置是逐级向上查找到的，在子目录运行也会命中上层配置；需要固定根目录时用 `-r`。
- 各类 lockfile 由 `@yangzw/codelint-config` 的全局锁文件规则统一排除，不参与任何校验与格式化；`package.json` 会参与校验与格式化，但字段不重排，保持原有顺序；`node_modules`、`dist`、`dist-vscode`、`coverage`、`.git`、`.next` 永远不校验；各校验器 `ignores` 命中的文件不会参与对应校验器，但仍会被 Format 阶段兜底清理（Markdown 保留正文行硬换行，文件末尾空白仍会清理）。
- 项目存在 `tsconfig.json` 且文件被其收录时才会开启类型感知规则，否则自动降级不会报解析错误。如果出现意料之外的类型报错，先确认目标文件是否被 `tsconfig.json` 收录。
- 校验只覆盖格式与静态可检问题，不能替代类型检查、测试和逻辑审查。