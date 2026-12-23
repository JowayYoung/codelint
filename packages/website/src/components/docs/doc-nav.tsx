"use client";

import type { ReactElement } from "react";
import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { DOCS_SIDEBAR } from "../../lib";

export function DocNav(): ReactElement {
	const pathname = usePathname();
	return (
		<nav aria-label="文档目录" className="lg:sticky lg:top-28">
			<p className="mono-label">文档</p>
			<ul className="mt-4 grid gap-1">
				{DOCS_SIDEBAR.map(item => {
					const active = pathname === item.href;
					return (
						<li key={item.href}>
							<Link
								aria-current={active ? "page" : undefined}
								className={cn(
									"flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm transition-colors",
									active ? "bg-[#46ec9d]/[0.08] font-medium text-[#46ec9d]" : "text-[#92a59b] hover:bg-white/[0.05] hover:text-[#eef6f1]"
								)}
								href={item.href}
							>
								{item.label}
							</Link>
						</li>
					);
				})}
			</ul>
			<div className="mt-6 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
				<p className="text-sm leading-relaxed text-[#92a59b]">在 GitHub 上反馈问题，或者直接发邮件。</p>
				<Link className="mt-3 inline-flex text-sm text-[#46ec9d] underline decoration-[#46ec9d]/40 underline-offset-4 hover:decoration-[#46ec9d]" href="/#faq">
					看 FAQ
				</Link>
			</div>
		</nav>
	);
}