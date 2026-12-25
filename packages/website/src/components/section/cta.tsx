import type { ReactElement } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";

import { CopyButton, Reveal } from "@/components/widget";
import { CLI_INSTALL_COMMAND, GITHUB_URL } from "@/libs";

export function Cta(): ReactElement {
	return (
		<section className="relative py-24 sm:py-32">
			<div className="shell">
				<Reveal className="relative overflow-hidden rounded-[2rem] border border-[#46ec9d]/20 bg-[radial-gradient(120%_140%_at_50%_0%,rgba(70,236,157,0.16),rgba(10,17,14,0.6)_45%,rgba(5,8,7,0.9))] px-6 py-16 text-center sm:px-12 sm:py-24">
					<div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(80%_80%_at_50%_50%,#000,transparent)]"></div>
					<div className="relative">
						<div className="inline-flex items-center gap-2 rounded-full border border-[#46ec9d]/25 bg-[#46ec9d]/[0.08] px-3 py-1 font-mono text-[11px] text-[#46ec9d]">
							<Sparkles aria-hidden="true" className="size-3.5" />
							现在，给你的仓库立个规矩
						</div>
						<h2 className="display mx-auto mt-6 max-w-3xl text-[2.2rem] text-[#f0f7f3] sm:text-5xl lg:text-6xl">
							让 AI 写得快，
							<br />
							<span className="text-[#46ec9d]">也让代码留得下。</span>
						</h2>
						<p className="mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-[#92a59b] sm:text-base">规则写在包里，配置留在项目根目录，AI 照着写、写完自己查。省下来的不是敲命令的时间，是下一个人接手时的胆量。</p>
						<div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
							<CopyButton className="border-white/15 bg-black/40" command={CLI_INSTALL_COMMAND} />
							<a className="btn btn-primary group" href={GITHUB_URL} rel="noreferrer" target="_blank">
								前往 GitHub
								<ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
							</a>
						</div>
						<p className="mt-6 font-mono text-[11px] tracking-wide text-[#7d8f86]">MIT License · 也支持 npm i -D @yangzw/codelint-skill 接入 AI 工作流</p>
					</div>
				</Reveal>
			</div>
		</section>
	);
}