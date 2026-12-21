import type { ReactElement } from "react";
import { ArrowUpRight, Mail } from "lucide-react";

import { GITHUB_URL, MAIL_ADDRESS, NPM_URL, SITE_BASE_PATH } from "../../lib";

const PRODUCT_LINKS = [
	{ href: "#why", label: "为什么是现在" },
	{ href: "#loop", label: "AI 自检闭环" },
	{ href: "#feature", label: "核心能力" },
	{ href: "#autofix", label: "自动修复" },
	{ href: "#usage", label: "三步接入" },
	{ href: "#rule", label: "内置规则" },
	{ href: "#roadmap", label: "语言路线" }
];

export function Footer(): ReactElement {
	return (
		<footer className="border-t border-white/[0.07]">
			<div className="shell py-12">
				<div className="grid gap-10 lg:grid-cols-12">
					<div className="lg:col-span-5">
						<div className="flex items-center gap-2.5">
							<img alt="Codelint" className="size-7 rounded-lg ring-1 ring-white/10" height={28} src={`${SITE_BASE_PATH}/logo.svg`} width={28} />
							<span className="font-mono text-sm font-semibold tracking-tight text-[#eef6f1]">Codelint</span>
						</div>
						<p className="mt-4 max-w-sm text-sm leading-[1.85] text-[#92a59b]">为 AI 编码时代准备的代码规范层。一个包收齐七个校验器，让每一行代码过同一道标尺。</p>
					</div>
					<div className="grid grid-cols-2 gap-8 lg:col-span-4">
						<div>
							<p className="mono-label">产品</p>
							<ul className="mt-4 grid gap-2.5 text-sm text-[#92a59b]">
								{PRODUCT_LINKS.map(link => (
									<li key={link.href}>
										<a className="transition-colors hover:text-[#46ec9d]" href={link.href}>{link.label}</a>
									</li>
								))}
							</ul>
						</div>
						<div>
							<p className="mono-label">资源</p>
							<ul className="mt-4 grid gap-2.5 text-sm text-[#92a59b]">
								<li>
									<a className="group inline-flex items-center gap-1 transition-colors hover:text-[#46ec9d]" href={GITHUB_URL} rel="noreferrer" target="_blank">
										GitHub 仓库
										<ArrowUpRight aria-hidden="true" className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
									</a>
								</li>
								<li>
									<a className="group inline-flex items-center gap-1 transition-colors hover:text-[#46ec9d]" href={NPM_URL} rel="noreferrer" target="_blank">
										npm 包
										<ArrowUpRight aria-hidden="true" className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
									</a>
								</li>
								<li>
									<a className="transition-colors hover:text-[#46ec9d]" href="#loop">AI Skill</a>
								</li>
								<li>
									<a className="inline-flex items-center gap-1.5 transition-colors hover:text-[#46ec9d]" href={`mailto:${MAIL_ADDRESS}`}>
										<Mail aria-hidden="true" className="size-3.5" />
										{MAIL_ADDRESS}
									</a>
								</li>
							</ul>
						</div>
					</div>
					<div className="lg:col-span-3">
						<p className="mono-label">状态</p>
						<div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
							<div className="flex items-center gap-2 text-sm text-[#eef6f1]">
								<span className="pulse-dot size-1.5 rounded-full bg-[#46ec9d]"></span>
								v1.0.0 · 已发布
							</div>
							<p className="mt-2 font-mono text-[11px] leading-relaxed text-[#62746b]">
								CLI · API · Vite · webpack
								<br />
								VS Code · AI Skill
							</p>
						</div>
					</div>
				</div>
				<div className="mt-12 flex flex-col gap-3 border-t border-white/[0.07] pt-6 text-xs text-[#62746b] sm:flex-row sm:items-center sm:justify-between">
					<p>© 2026 Codelint · MIT License · 作者 JowayYoung</p>
					<p className="font-mono">check · fix · format — in the loop.</p>
				</div>
			</div>
		</footer>
	);
}