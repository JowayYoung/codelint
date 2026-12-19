import type { ReactElement } from "react";

import { SectionHeading } from "../widgets";

const FAQS = [
	{
		answer: "装 codelint 就自带 Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint、Htmllint、Prettier 以及它们的预设，不用再单独装、也不用处理版本冲突。规则与格式化配置内置不可改，输出与退出码统一，还能自动修复回写并接入构建、编辑器与 AI 工作流。",
		question: "它和直接装 Eslint + Prettier 有什么区别？"
	},
	{
		answer: "通过 ignores 按路径或文件排除，或用 enable 关掉某个校验器。不开放逐条规则开关是有意为之：只有标准统一，仓库之间才不会各自漂移。",
		question: "规则改不了，遇到特殊情况怎么办？"
	},
	{
		answer: "不会。它不读取用户目录或项目里的任何 Eslint、Stylelint、Prettier 配置，规则完全以 codelint 内置的为准。",
		question: "会读项目里原有的 .eslintrc 或 .prettierrc 吗？"
	},
	{
		answer: "安装 @codelint/skill 后，项目里会有一份 SKILL.md，告诉 AI 在本次会话代码写完时统一运行 codelint，把剩余问题修到退出码为 0 再结束任务。任何能读取项目技能文件的 AI 助手都可以按这份说明工作。",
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
		answer: "目前完整覆盖前端全链路（TS / JS / JSX / Vue、CSS / SCSS / Less、HTML、Markdown、JSON、YAML 等）。Go、Python、Rust 在路线图上，会沿用同一套接入方式：一个依赖、一份配置、一条命令。",
		question: "支持 Go、Python、Rust 吗？"
	}
];

function Faq(): ReactElement {
	return (
		<section className="border-t border-white/[0.06] py-24 sm:py-32" id="faq">
			<div className="shell">
				<div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
					<div className="lg:col-span-4">
						<div className="lg:sticky lg:top-28" data-reveal>
							<SectionHeading description="还没解决的疑问，欢迎到 GitHub 提 issue，或者直接发邮件。" index="08 / FAQ" title="常见问题" />
						</div>
					</div>
					<div className="lg:col-span-8">
						<div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
							{FAQS.map(item => (
								<details key={item.question} className="group py-5">
									<summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-[15px] font-medium text-[#eef6f1] transition-colors hover:text-[#a8ffd5] sm:text-base">
										{item.question}
										<span aria-hidden="true" className="mt-0.5 shrink-0 font-mono text-lg leading-none text-[#46ec9d] transition-transform duration-300 group-open:rotate-45">+</span>
									</summary>
									<p className="mt-3 max-w-2xl pr-8 text-sm leading-[1.85] text-[#92a59b]">{item.answer}</p>
								</details>
							))}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export { Faq };