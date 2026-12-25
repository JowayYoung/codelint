import type { ReactElement } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { CopyButton, LoopConsole, Reveal } from "@/components/widget";
import { CLI_INSTALL_COMMAND, GITHUB_URL } from "@/libs";

const STATS = [
	{ label: "校验器合一", value: "7" },
	{ label: "个配置文件", value: "1" },
	{ label: "条自研规则", value: "5" },
	{ label: "种接入形态", value: "6" }
];

export function Hero(): ReactElement {
	return (
		<section className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-40" id="top">
			<div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-[560px] w-[1100px] -translate-x-1/2 rounded-full bg-[#46ec9d]/[0.09] blur-[120px]"></div>
			<div className="shell relative grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
				<div className="lg:col-span-6">
					<Reveal className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5">
						<span className="relative flex size-1.5">
							<span className="absolute inline-flex size-full animate-ping rounded-full bg-[#46ec9d] opacity-60"></span>
							<span className="relative inline-flex size-1.5 rounded-full bg-[#46ec9d]"></span>
						</span>
						<span className="font-mono text-[11px] tracking-wide text-[#cfe0d6]">给 AI 时代的代码规范层</span>
						<span className="hidden h-3 w-px bg-white/15 sm:block"></span>
						<span className="hidden font-mono text-[11px] text-[#46ec9d] sm:inline">Lint = Check → Fix → Format</span>
					</Reveal>
					<Reveal as="h1" className="display mt-7 text-[2.6rem] text-[#f0f7f3] sm:text-[3.4rem] lg:text-[3.9rem] xl:text-[4.4rem]" delay={0.06}>
						AI 写得越多，
						<br />
						代码越要
						<span className="relative whitespace-nowrap text-[#46ec9d]">
							有规矩
							<span aria-hidden="true" className="absolute -bottom-1 left-0 h-[3px] w-full bg-gradient-to-r from-[#46ec9d] via-[#46ec9d]/50 to-transparent sm:-bottom-2"></span>
						</span>
					</Reveal>
					<Reveal as="p" className="mt-7 max-w-xl text-[15px] leading-[1.85] text-[#92a59b] sm:text-base" delay={0.12}>
						Codelint 是一个 Lint。将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖，一个 Lint 完成 Check、Fix、Format 三个校验工作。规则内置、自动修复、统一输出，让 AI 写完代码后，自己跑完最后一公里。
					</Reveal>
					<Reveal className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center" delay={0.18}>
						<CopyButton command={CLI_INSTALL_COMMAND} />
						<a className="btn btn-ghost group" href="#loop">
							看 AI 怎么使用
							<ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
						</a>
					</Reveal>
					<Reveal className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-6 border-t border-white/[0.07] pt-7 sm:grid-cols-4" delay={0.24}>
						{STATS.map(item => (
							<div key={item.label}>
								<p className="font-mono text-2xl font-semibold text-[#eef6f1]">{item.value}</p>
								<p className="mt-1 text-xs text-[#7d8f86]">{item.label}</p>
							</div>
						))}
					</Reveal>
					<Reveal className="mt-7" delay={0.3}>
						<a className="group inline-flex items-center gap-2 text-sm text-[#92a59b] underline decoration-white/15 underline-offset-4 transition-colors hover:text-[#46ec9d] hover:decoration-[#46ec9d]/60" href={GITHUB_URL} rel="noreferrer" target="_blank">
							在 GitHub 上查看源码
							<ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
						</a>
					</Reveal>
				</div>
				<Reveal className="relative min-w-0 lg:col-span-6" delay={0.18}>
					<div aria-hidden="true" className="absolute -inset-8 -z-10 rounded-full bg-[#46ec9d]/[0.07] blur-3xl"></div>
					<LoopConsole />
					<div className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[#7d8f86]">
						<span>one command · seven linters · zero config drift</span>
						<span className="hidden sm:inline">raw → pass</span>
					</div>
				</Reveal>
			</div>
		</section>
	);
}