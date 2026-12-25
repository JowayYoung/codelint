import type { ReactElement } from "react";
import { ShieldCheck, WandSparkles } from "lucide-react";
import Link from "next/link";

import { Reveal, SectionHeading } from "@/components/widget";
import { CUSTOM_RULES, LINTERS } from "@/libs";

export function Rule(): ReactElement {
	return (
		<section className="border-y border-white/[0.06] bg-white/[0.015] py-24 sm:py-32" id="rule">
			<div className="shell">
				<SectionHeading description="社区规则集 + 五条自研 Eslint 规则全部内置，可自动修复；不开放逐条开关，所有项目共享同一套标准。" index="06 / Built-in Rules" title={<>规则不是建议，<span className="whitespace-nowrap text-[#46ec9d]">是底线。</span></>} />
				<div className="mt-12 grid gap-3">
					{CUSTOM_RULES.map((rule, index) => (
						<Reveal key={rule.name} className="flex flex-col gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 py-4 transition-colors hover:border-[#46ec9d]/30 hover:bg-[#46ec9d]/[0.04] sm:flex-row sm:items-center sm:gap-6" delay={index * 0.06}>
							<span className="font-mono text-[11px] text-[#7d8f86]">0{index + 1}</span>
							<h3 className="shrink-0 font-mono text-sm text-[#46ec9d] sm:w-[19rem]">{rule.name}</h3>
							<p className="min-w-0 flex-1 text-sm leading-relaxed text-[#92a59b]">{rule.desc}</p>
							<span className="inline-flex shrink-0 items-center gap-1 self-start rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[#7d8f86] sm:self-center">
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
						<p className="font-mono text-[11px] text-[#7d8f86]">同一套输出 · 同一个退出码</p>
					</div>
					<div className="overflow-x-auto">
						<table className="w-full min-w-[720px] border-collapse text-left text-sm">
							<caption className="sr-only">七个校验器的负责文件与职责</caption>
							<thead>
								<tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-[0.16em] text-[#7d8f86]">
									<th className="px-5 py-3 font-normal" scope="col">校验器</th>
									<th className="px-5 py-3 font-normal" scope="col">负责文件</th>
									<th className="px-5 py-3 font-normal" scope="col">管什么</th>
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
				<Reveal className="mt-6 flex flex-col items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-center sm:justify-between" delay={0.08}>
					<p className="text-sm text-[#92a59b]">想知道每条规则具体怎么排、怎么改，看规则明细。</p>
					<Link className="btn btn-ghost group px-4 py-2 text-[13px]" href="/docs/rules">
						规则明细
					</Link>
				</Reveal>
			</div>
		</section>
	);
}