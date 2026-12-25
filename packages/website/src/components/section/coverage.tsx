import type { ReactElement } from "react";
import { cn } from "cn";
import { CircleDot, Rocket } from "lucide-react";

import { Reveal, SectionHeading } from "@/components/widget";

const COVERED = [
	{ items: ["TypeScript", "JavaScript", "JSX / TSX", "Vue"], title: "代码" },
	{ items: ["CSS", "SCSS", "Less", "HTML"], title: "样式与结构" },
	{ items: ["Markdown", "JSON", "JSONC", "YAML"], title: "内容与配置" },
	{ items: ["JSON5", "GraphQL", "Handlebars", "WXS"], title: "其余文件 · Prettier 接管" }
];

const ROADMAP = [
	{ desc: "格式化、import 分组与静态检查统一口径。", name: "Go", status: "NEXT" },
	{ desc: "格式化、import 排序与 Lint 规则内置。", name: "Python", status: "PLANNED" },
	{ desc: "rustfmt 与 clippy 规则统一收口。", name: "Rust", status: "PLANNED" }
];

export function Coverage(): ReactElement {
	return (
		<section className="relative py-24 sm:py-32" id="roadmap">
			<div className="shell">
				<SectionHeading description="TypeScript 这条链路已经打磨完成：能跑、能自动修、能进 CI。接下来用同一套方式接入后端语言，让整个仓库守同一条规矩。" index="07 / Coverage & Roadmap" title={<>今天守住前端全链路，<br /><span className="whitespace-nowrap text-[#46ec9d]">明天守住整个仓库</span></>} />
				<div className="mt-12 grid gap-4 lg:grid-cols-12">
					<Reveal className="card p-6 sm:p-8 lg:col-span-7">
						<div className="flex flex-wrap items-center justify-between gap-3">
							<div className="flex items-center gap-2.5">
								<CircleDot aria-hidden="true" className="size-3.5 text-[#46ec9d]" />
								<p className="mono-label text-[#cfe0d6]">已覆盖 · 前端全链路</p>
							</div>
							<span className="rounded-full border border-[#46ec9d]/25 bg-[#46ec9d]/[0.07] px-2.5 py-1 font-mono text-[10px] text-[#46ec9d]">shipping</span>
						</div>
						<div className="mt-7 grid gap-6 sm:grid-cols-2">
							{COVERED.map(group => (
								<div key={group.title}>
									<p className="font-mono text-[11px] uppercase tracking-wider text-[#7d8f86]">{group.title}</p>
									<div className="mt-3 flex flex-wrap gap-2">
										{group.items.map(item => <span key={item} className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 font-mono text-xs text-[#cfe0d6]">{item}</span>)}
									</div>
								</div>
							))}
						</div>
					</Reveal>
					<Reveal className="card card-featured p-6 sm:p-8 lg:col-span-5" delay={0.08}>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<p className="mono-label flex items-center gap-2 text-[#cfe0d6]">
								<Rocket aria-hidden="true" className="size-3.5 text-[#46ec9d]" />
								接下来 · 后端语言
							</p>
							<span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[10px] text-[#92a59b]">roadmap</span>
						</div>
						<div className="mt-6 grid gap-3">
							{ROADMAP.map(item => (
								<div key={item.name} className="flex items-start gap-4 rounded-xl border border-white/[0.07] bg-black/20 px-4 py-3.5">
									<span className="w-16 shrink-0 pt-0.5 font-mono text-sm font-semibold text-[#eef6f1]">{item.name}</span>
									<div className="min-w-0 flex-1">
										<p className="text-[13px] leading-relaxed text-[#92a59b]">{item.desc}</p>
									</div>
									<span className={cn("shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px]", item.status === "NEXT" ? "border-[#46ec9d]/30 text-[#46ec9d]" : "border-white/10 text-[#7d8f86]")}>{item.status}</span>
								</div>
							))}
						</div>
						<p className="mt-5 text-xs leading-relaxed text-[#92a59b]">同一种接入方式：同一个包、同一份配置、同一条命令、同一个退出码。后端代码也纳入同一条规矩。</p>
						<p className="mt-2 text-xs leading-relaxed text-[#7d8f86]">先挑这三门，是因为它们各自有一套官方格式化工具与静态检查工具，接进来之后 Codelint 能直接复用，而不是重写一套。</p>
					</Reveal>
				</div>
				<Reveal className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 rounded-xl border border-white/[0.06] bg-white/[0.015] px-5 py-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[#7d8f86]" delay={0.06}>
					<span><span className="text-[#46ec9d]">Check</span> 检查</span>
					<span className="text-white/15">/</span>
					<span><span className="text-[#46ec9d]">Fix</span> 自动修复</span>
					<span className="text-white/15">/</span>
					<span><span className="text-[#46ec9d]">Format</span> 格式化</span>
					<span className="text-white/15">/</span>
					<span><span className="text-[#46ec9d]">Loop</span> 交给 AI 自检</span>
				</Reveal>
			</div>
		</section>
	);
}