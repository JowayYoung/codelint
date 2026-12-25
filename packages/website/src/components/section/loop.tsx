import type { ReactElement } from "react";

import { CodePanel, CopyButton, Reveal, SectionHeading } from "@/components/widget";
import { CODE, SKILL_INSTALL_COMMAND } from "@/libs";

const LOOP_STEPS = [
	{
		body: "SKILL.md 写清缩进、引号、import / export 排序、无注释等内置风格，AI 一次写对，少走校验往返。",
		tag: "READ",
		title: "写之前：把规矩交给 AI"
	},
	{
		body: "本次会话的代码全部写完后，统一执行 node_modules/.bin/codelint -p 校验改动文件。不每写一个文件就跑一遍，把时间留给真正的问题。",
		tag: "RUN",
		title: "写完后：一条命令跑完"
	},
	{
		body: "import / export 排序与聚合、缩进引号分号、函数体空行、CSS 属性排序、JSON / YAML 键排序、HTML 缩进，都会就地写回磁盘。",
		tag: "FIX",
		title: "先自动修复能改的"
	},
	{
		body: "输出里剩下的就是需要判断的问题。AI 逐条修完再跑，直到「校验通过，未发现问题」。错误不跨会话，代码不跨代腐烂。",
		tag: "VERIFY",
		title: "复检到退出码为 0"
	}
];

const SKILL_SAMPLE = `<span class="${CODE.comment}">---</span>
<span class="${CODE.keyword}">name</span>: codelint
<span class="${CODE.keyword}">description</span>: 写完代码后用 Codelint 校验并修复
<span class="${CODE.comment}">---</span>

<span class="${CODE.ok}">## 核心循环</span>
1. 本次会话的代码全部写完后统一执行
   <span class="${CODE.string}">node_modules/.bin/codelint -p &lt;改动文件&gt;</span>
2. 自动修复已就地写回磁盘
3. 逐条修复剩余问题并复检
4. 退出码为 0 才算完成`;

export function Loop(): ReactElement {
	return (
		<section className="border-y border-white/[0.06] bg-white/[0.015] py-24 sm:py-32" id="loop">
			<div className="shell">
				<div className="grid gap-10 lg:grid-cols-12 lg:items-end">
					<div className="lg:col-span-8">
						<SectionHeading description="AI 不缺写代码的能力，缺的是一个写完之后的强制反馈。@yangzw/codelint-skill 把校验写进 AI 的工作流：会话收尾跑一次，修到通过再交付。" index="02 / The Loop" title={<>把 Lint 塞进 <span className="whitespace-nowrap text-[#46ec9d]">AI 的循环</span>里</>} />
					</div>
					<Reveal className="lg:col-span-4 lg:justify-self-end" delay={0.12}>
						<p className="mono-label">安装 Skill</p>
						<CopyButton className="mt-3" command={SKILL_INSTALL_COMMAND} />
						<p className="mt-3 text-xs leading-relaxed text-[#7d8f86]">装好后把包里的 SKILL.md 放到 AI 助手读取技能说明的位置。</p>
					</Reveal>
				</div>
				<div className="mt-14 grid gap-6 lg:grid-cols-12">
					<ol className="grid gap-0 lg:col-span-7">
						{LOOP_STEPS.map((step, index) => (
							<Reveal key={step.title} as="li" className="relative grid grid-cols-[auto_1fr] gap-5 pb-6 last:pb-0" delay={index * 0.08}>
								<div className="relative flex flex-col items-center">
									<span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#46ec9d]/30 bg-[#46ec9d]/[0.08] font-mono text-xs text-[#46ec9d]">{index + 1}</span>
									{index < LOOP_STEPS.length - 1 && <span aria-hidden="true" className="mt-2 w-px flex-1 bg-gradient-to-b from-[#46ec9d]/30 to-white/[0.06]"></span>}
								</div>
								<div className="card card-hover p-5 sm:p-6">
									<div className="flex flex-wrap items-center gap-2.5">
										<h3 className="text-lg font-semibold text-[#eef6f1]">{step.title}</h3>
										<span className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#7d8f86]">{step.tag}</span>
									</div>
									<p className="mt-2.5 text-sm leading-[1.85] text-[#92a59b]">{step.body}</p>
								</div>
							</Reveal>
						))}
					</ol>
					<Reveal className="min-w-0 lg:col-span-5" delay={0.12}>
						<div className="lg:sticky lg:top-28">
							<CodePanel code={SKILL_SAMPLE} title="SKILL.md · Codelint" />
							<div className="mt-4 rounded-xl border border-[#46ec9d]/20 bg-[#46ec9d]/[0.05] p-4">
								<p className="text-sm leading-relaxed text-[#cfe6d9]">不逐文件打扰，不凭记忆猜格式。会话收尾统一校验，能自动修的当场回写，修不了的列出来让 AI 改到通过。</p>
							</div>
						</div>
					</Reveal>
				</div>
			</div>
		</section>
	);
}