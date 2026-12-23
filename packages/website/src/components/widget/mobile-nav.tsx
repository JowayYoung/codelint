"use client";

import type { ReactElement } from "react";
import { cn } from "cn";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { GITHUB_URL, NAV_LINKS } from "../../lib";
import { usePrefersReducedMotion } from "./use-reduced-motion";

const DOCS_HREF = "/docs";
const PANEL_ID = "mobile-nav-panel";

interface MobileNavProps {
	activeHref?: string
}

export function MobileNav({ activeHref }: MobileNavProps): ReactElement {
	const [open, setOpen] = useState(false);
	const reduced = usePrefersReducedMotion();
	const triggerRef = useRef<HTMLButtonElement>(null);
	useEffect(() => {
		if (!open) {
			return;
		}
		function handleKeyDown(event: KeyboardEvent): void {
			if (event.key === "Escape") {
				setOpen(false);
				triggerRef.current?.focus();
			}
		}
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [open]);
	function handleClose(): void {
		setOpen(false);
	}
	return (
		<div className="lg:hidden">
			<motion.button
				ref={triggerRef}
				aria-controls={PANEL_ID}
				aria-expanded={open}
				aria-label={open ? "关闭导航菜单" : "打开导航菜单"}
				className={cn(
					"flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/10 text-[#eaf3ee] transition-colors hover:border-[#46ec9d]/40 hover:text-[#46ec9d]",
					open && "border-[#46ec9d]/40 text-[#46ec9d]"
				)}
				type="button"
				whileTap={reduced ? undefined : { scale: 0.92 }}
				onClick={() => setOpen(value => !value)}
			>
				<AnimatePresence initial={false} mode="wait">
					<motion.span
						key={open ? "close" : "menu"}
						animate={{ opacity: 1, rotate: 0, scale: 1 }}
						className="flex"
						exit={reduced ? undefined : { opacity: 0, rotate: open ? 90 : -90, scale: 0.6 }}
						initial={reduced ? false : { opacity: 0, rotate: open ? -90 : 90, scale: 0.6 }}
						transition={{ duration: reduced ? 0 : 0.18 }}
					>
						{open ? <X aria-hidden="true" className="size-4.5" /> : <Menu aria-hidden="true" className="size-4.5" />}
					</motion.span>
				</AnimatePresence>
			</motion.button>
			<AnimatePresence initial={false}>
				{open && (
					<motion.div
						animate={{ opacity: 1, scale: 1, y: 0 }}
						className="fixed inset-x-4 top-[72px] origin-top rounded-2xl border border-white/10 bg-[#080d0b] p-3 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.8)] sm:top-[84px]"
						exit={reduced ? undefined : { opacity: 0, scale: 0.97, transition: { duration: 0.15 }, y: -8 }}
						id={PANEL_ID}
						initial={reduced ? false : { opacity: 0, scale: 0.96, y: -10 }}
						transition={{ duration: reduced ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
					>
						<ul className="grid gap-1">
							{NAV_LINKS.map(link => (
								<li key={link.href}>
									<Link
										aria-current={activeHref === link.href ? "location" : undefined}
										className={cn(
											"flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-colors",
											activeHref === link.href ? "bg-[#46ec9d]/[0.08] font-medium text-[#46ec9d]" : "text-[#cfe0d6] hover:bg-white/[0.05] hover:text-white"
										)}
										href={`/${link.href}`}
										onClick={handleClose}
									>
										{link.label}
									</Link>
								</li>
							))}
							<li>
								<Link className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm text-[#cfe0d6] transition-colors hover:bg-white/[0.05] hover:text-white" href={DOCS_HREF} onClick={handleClose}>
									文档
								</Link>
							</li>
						</ul>
						<a className="mt-2 flex items-center justify-center gap-1.5 rounded-xl border border-[#46ec9d]/30 bg-[#46ec9d]/10 px-4 py-2.5 text-sm font-medium text-[#a8ffd5]" href={GITHUB_URL} rel="noreferrer" target="_blank">
							GitHub 仓库
							<ArrowUpRight aria-hidden="true" className="size-4" />
						</a>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}