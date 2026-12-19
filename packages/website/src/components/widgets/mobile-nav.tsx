"use client";

import type { ReactElement } from "react";
import { useState } from "react";

import { GITHUB_URL, NAV_LINKS } from "../../lib";

function MobileNav(): ReactElement {
	const [open, setOpen] = useState(false);
	function handleClose(): void {
		setOpen(false);
	}
	return (
		<div className="lg:hidden">
			<button aria-expanded={open} aria-label="打开导航菜单" className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/10 text-[#eaf3ee] transition-colors hover:border-[#46ec9d]/40 hover:text-[#46ec9d]" type="button" onClick={() => setOpen(value => !value)}>
				<span aria-hidden="true" className="relative block h-3 w-4">
					<span className={`absolute left-0 h-px w-full bg-current transition-all duration-200 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
					<span className={`absolute left-0 top-1.5 h-px w-full bg-current transition-opacity duration-200 ${open ? "opacity-0" : "opacity-100"}`} />
					<span className={`absolute left-0 h-px w-full bg-current transition-all duration-200 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
				</span>
			</button>
			{open && (
				<div className="fixed inset-x-4 top-[72px] rounded-2xl border border-white/10 bg-[#080d0b] p-3 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.8)] sm:top-[84px]">
					<ul className="grid gap-1">
						{NAV_LINKS.map(link => (
							<li key={link.href}>
								<a className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm text-[#cfe0d6] transition-colors hover:bg-white/[0.05] hover:text-white" href={link.href} onClick={handleClose}>
									{link.label}
								</a>
							</li>
						))}
					</ul>
					<a className="mt-2 flex items-center justify-center rounded-xl border border-[#46ec9d]/30 bg-[#46ec9d]/10 px-4 py-2.5 text-sm font-medium text-[#a8ffd5]" href={GITHUB_URL} rel="noreferrer" target="_blank">
						GitHub 仓库 ↗
					</a>
				</div>
			)}
		</div>
	);
}

export { MobileNav };