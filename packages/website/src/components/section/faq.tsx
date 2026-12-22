"use client";

import type { ReactElement } from "react";
import { cn } from "cn";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { Reveal, SectionHeading, usePrefersReducedMotion } from "../widget";

const FAQS = [
	{
		answer: "装 Codelint 就自带 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint、Prettier 以及它们的预设，不用再单独装、也不用处理版本冲突。规则与格式化配置内置不可改，输出与退出码统一，还能自动修复回写并接入构建、编辑器与 AI 工作流。",
		question: "它和直接装 Eslint + Prettier 有什么区别？"
	},
	{
		answer: "需要 Node >= 26.0.0。CLI、API 与各插件都声明了同样的 engines，版本不满足时包管理器会直接拦下安装。",
		question: "对 Node 版本有要求吗？"
	},
	{
		answer: "通过 ignores 按路径或文件排除，或用 enable 关掉某个校验器。不开放逐条规则开关是有意为之：只有标准统一，仓库之间才不会各自漂移。",
		question: "规则改不了，遇到特殊情况怎么办？"
	},
	{
		answer: "不会。它不读取用户目录或项目里的任何 Stylelint、Eslint、Prettier 配置，规则完全以 Codelint 内置的为准。",
		question: "会读项目里原有的 .eslintrc 或 .prettierrc 吗？"
	},
	{
		answer: "安装 @yangzw/codelint-skill 后，把包里的 SKILL.md 放到 AI 助手读取技能说明的位置。它会告诉 AI 在本次会话代码写完时统一运行 codelint，把剩余问题修到退出码为 0 再结束任务。任何能读取技能说明的 AI 助手都可以按这份说明工作。",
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

export function Faq(): ReactElement {
	const [open, setOpen] = useState<number | null>(null);
	const reduced = usePrefersReducedMotion();
	return (
		<section className="border-t border-white/[0.06] py-24 sm:py-32" id="faq">
			<div className="shell">
				<div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
					<div className="lg:col-span-4">
						<Reveal className="lg:sticky lg:top-28">
							<SectionHeading description="还没解决的疑问，欢迎到 GitHub 提 issue，或者直接发邮件。" index="08 / FAQ" title="常见问题" />
						</Reveal>
					</div>
					<div className="lg:col-span-8">
						<div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
							{FAQS.map((item, index) => {
								const isOpen = open === index;
								const panelId = `faq-panel-${index}`;
								return (
									<div key={item.question} className="py-5">
										<button
											aria-controls={panelId}
											aria-expanded={isOpen}
											className="flex w-full cursor-pointer items-start justify-between gap-6 text-left text-[15px] font-medium text-[#eef6f1] transition-colors hover:text-[#a8ffd5] sm:text-base"
											type="button"
											onClick={() => setOpen(isOpen ? null : index)}
										>
											<span>{item.question}</span>
											<motion.span
												animate={{ rotate: isOpen ? 45 : 0 }}
												className={cn(
													"mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
													isOpen ? "border-[#46ec9d]/50 bg-[#46ec9d]/10 text-[#46ec9d]" : "border-white/10 text-[#46ec9d]"
												)}
												transition={reduced ? { duration: 0 } : { damping: 30, stiffness: 500, type: "spring" }}
											>
												<Plus aria-hidden="true" className="size-3.5" />
											</motion.span>
										</button>
										<AnimatePresence initial={false}>
											{isOpen && (
												<motion.div
													key="content"
													animate={{ height: "auto", opacity: 1 }}
													className="overflow-hidden"
													exit={reduced ? undefined : { height: 0, opacity: 0, transition: { duration: 0.22 } }}
													id={panelId}
													initial={reduced ? false : { height: 0, opacity: 0 }}
													transition={reduced ? { duration: 0 } : { height: { duration: 0.3, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.22 } }}
												>
													<p className="max-w-2xl pr-8 pt-3 text-sm leading-[1.85] text-[#92a59b]">{item.answer}</p>
												</motion.div>
											)}
										</AnimatePresence>
									</div>
								);
							})}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}