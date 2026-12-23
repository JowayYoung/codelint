import type { ReactElement } from "react";
import { ShieldCheck, WandSparkles } from "lucide-react";

import { Reveal, SectionHeading } from "../widget";

const BUILTIN_RULES = [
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
		desc: "移除行注释与块注释，只保留 /// 三斜线指令。需要解释的话留在回复里，不写进代码。",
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
		desc: "stylelint-config-standard + 属性排序，rpx 等单位放行；scss 额外走 standard-scss 规则",
		files: "css · less · scss · vue · html（内嵌样式）",
		name: "Stylelint"
	},
	{
		desc: "eslint-config-love + @stylistic + typescript-eslint + React / Vue / HTML 规则集，tab 缩进、双引号、分号、对象键升序与内置排序规则；纯 JS 文件不要求类型标注",
		files: "js · ts · jsx · tsx · cjs · mjs · cts · mts · vue · html",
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
		files: "json5 · graphql · handlebars · mdx 等",
		name: "Prettier"
	}
];

export function Rule(): ReactElement {
	return (
		<section className="border-y border-white/[0.06] bg-white/[0.015] py-24 sm:py-32" id="rule">
			<div className="shell">
				<SectionHeading description="社区规则集 + 五条自研 Eslint 规则全部内置，可自动修复；不开放逐条开关，所有项目共享同一套标准。" index="06 / Built-in Rules" title={<>规则不是建议，<span className="whitespace-nowrap text-[#46ec9d]">是底线。</span></>} />
				<div className="mt-12 grid gap-3">
					{BUILTIN_RULES.map((rule, index) => (
						<Reveal key={rule.name} className="flex flex-col gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 py-4 transition-colors hover:border-[#46ec9d]/30 hover:bg-[#46ec9d]/[0.04] sm:flex-row sm:items-center sm:gap-6" delay={index * 0.06}>
							<span className="font-mono text-[11px] text-[#4b5c54]">0{index + 1}</span>
							<h3 className="shrink-0 font-mono text-sm text-[#46ec9d] sm:w-[19rem]">{rule.name}</h3>
							<p className="min-w-0 flex-1 text-sm leading-relaxed text-[#92a59b]">{rule.desc}</p>
							<span className="inline-flex shrink-0 items-center gap-1 self-start rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[#62746b] sm:self-center">
								<WandSparkles aria-hidden="true" className="size-3" />
								auto-fix
							</span>
						</Reveal>
					))}
				</div>
				<Reveal className="mt-14 overflow-hidden rounded-2xl border border-white/[0.08]" delay={0.06}>
					<div className="flex flex-col gap-2 border-b border-white/[0.07] bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
						<h3 className="flex items-center gap-2 text-base font-semibold text-[#eef6f1]">
							<ShieldCheck aria-hidden="true" className="size-4 text-[#46ec9d]" />
							七个校验器，各管一段
						</h3>
						<p className="font-mono text-[11px] text-[#62746b]">同一套输出 · 同一个退出码</p>
					</div>
					<div className="overflow-x-auto">
						<table className="w-full min-w-[720px] border-collapse text-left text-sm">
							<thead>
								<tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-[0.16em] text-[#62746b]">
									<th className="px-5 py-3 font-normal">校验器</th>
									<th className="px-5 py-3 font-normal">负责文件</th>
									<th className="px-5 py-3 font-normal">管什么</th>
								</tr>
							</thead>
							<tbody>
								{LINTERS.map(linter => (
									<tr key={linter.name} className="border-b border-white/[0.05] transition-colors last:border-0 hover:bg-white/[0.02]">
										<td className="whitespace-nowrap px-5 py-4 align-top font-mono text-[13px] text-[#eef6f1]">{linter.name}</td>
										<td className="whitespace-nowrap px-5 py-4 align-top font-mono text-[11px] leading-relaxed text-[#46ec9d]/80">{linter.files}</td>
										<td className="px-5 py-4 align-top text-[13px] leading-relaxed text-[#92a59b]">{linter.desc}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</Reveal>
			</div>
		</section>
	);
}