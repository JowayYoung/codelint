import type { ReactElement } from "react";

import { GITHUB_URL, INSTALL_COMMAND } from "../../lib";
import { CopyButton } from "../widgets";

function Cta(): ReactElement {
	return (
		<section className="relative py-24 sm:py-32">
			<div className="shell">
				<div className="relative overflow-hidden rounded-[2rem] border border-[#46ec9d]/20 bg-[radial-gradient(120%_140%_at_50%_0%,rgba(70,236,157,0.16),rgba(10,17,14,0.6)_45%,rgba(5,8,7,0.9))] px-6 py-16 text-center sm:px-12 sm:py-24">
					<div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(80%_80%_at_50%_50%,#000,transparent)]" />
					<div className="relative">
						<div className="inline-flex items-center gap-2 rounded-full border border-[#46ec9d]/25 bg-[#46ec9d]/[0.08] px-3 py-1 font-mono text-[11px] text-[#46ec9d]">
							<span className="size-1.5 rounded-full bg-[#46ec9d]" />
							现在，给你的仓库立个规矩
						</div>
						<h2 className="display mx-auto mt-6 max-w-3xl text-[2.2rem] text-[#f0f7f3] sm:text-5xl lg:text-6xl">
							让 AI 写得快，
							<br />
							<span className="text-[#46ec9d]">也让代码留得下。</span>
						</h2>
						<p className="mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-[#92a59b] sm:text-base">一个依赖，一个配置文件，一条命令。把规矩装进项目，把标准交给 AI，剩下的交给 Codelint。</p>
						<div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
							<CopyButton className="border-white/15 bg-black/40" command={INSTALL_COMMAND} />
							<a className="btn btn-primary" href={GITHUB_URL} rel="noreferrer" target="_blank">
								前往 GitHub
								<span aria-hidden="true">↗</span>
							</a>
						</div>
						<p className="mt-6 font-mono text-[11px] tracking-wide text-[#62746b]">MIT License · 也支持 npm i -D @codelint/skill 接入 AI 工作流</p>
					</div>
				</div>
			</div>
		</section>
	);
}

export { Cta };