"use client";

import type { ReactElement } from "react";
import { cn } from "cn";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { MobileNav, usePrefersReducedMotion } from "@/components/widget";
import { GITHUB_URL, NAV_LINKS, SITE_BASE_PATH } from "@/libs";

const DOCS_HREF = "/docs";
const SCROLL_OFFSET = 96;
const SCROLL_THRESHOLD = 12;

interface ScrollState {
	active: string
	scrolled: boolean
}

function useScrollState(): ScrollState {
	const [active, setActive] = useState("");
	const [scrolled, setScrolled] = useState(false);
	useEffect(() => {
		const sections = NAV_LINKS.map(link => document.getElementById(link.href.slice(1))).filter((section): section is HTMLElement => section !== null);
		let frame = 0;
		function sync(): void {
			frame = 0;
			setScrolled(window.scrollY > SCROLL_THRESHOLD);
			const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
			let current = "";
			for (const section of sections) {
				if (section.getBoundingClientRect().top <= SCROLL_OFFSET) {
					current = `#${section.id}`;
				}
			}
			const last = sections.at(-1);
			if (atBottom && last) {
				current = `#${last.id}`;
			}
			setActive(current);
		}
		function schedule(): void {
			if (frame !== 0) {
				return;
			}
			frame = requestAnimationFrame(sync);
		}
		schedule();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		return () => {
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			if (frame !== 0) {
				cancelAnimationFrame(frame);
			}
		};
	}, []);
	return { active, scrolled };
}

function GitHubMark(): ReactElement {
	return (
		<svg aria-hidden="true" className="size-4" fill="currentColor" viewBox="0 0 24 24">
			<path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.2-.02-2.18-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.45.11-3.03 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 2.88-.39c.98 0 1.96.13 2.88.39 2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.74.11 3.03.73.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
		</svg>
	);
}

export function Header(): ReactElement {
	const { active, scrolled } = useScrollState();
	const reduced = usePrefersReducedMotion();
	return (
		<motion.header
			animate={{ opacity: 1 }}
			className={cn(
				"fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl transition-colors duration-300",
				scrolled ? "border-white/10 bg-[#050807]/90 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.9)]" : "border-white/[0.06] bg-[#050807]/70"
			)}
			initial={reduced ? false : { opacity: 0 }}
			transition={{ duration: reduced ? 0 : 0.45, ease: "easeOut" }}
		>
			<nav className="shell flex h-16 items-center gap-4 sm:h-[72px]">
				<Link className="group flex shrink-0 items-center gap-2.5" href="/">
					<img alt="" className="size-7 rounded-lg ring-1 ring-white/10 transition-shadow group-hover:shadow-[0_0_24px_rgba(70,236,157,0.4)]" height={28} src={`${SITE_BASE_PATH}/logo.svg`} width={28} />
					<span className="font-mono text-sm font-semibold tracking-tight text-[#eef6f1]">Codelint</span>
					<span className="hidden rounded-full border border-[#46ec9d]/25 bg-[#46ec9d]/[0.08] px-2 py-0.5 font-mono text-[10px] text-[#46ec9d] sm:inline">v1.0.0</span>
				</Link>
				<div className="ml-auto hidden items-center gap-0.5 lg:flex">
					{NAV_LINKS.map(link => (
						<Link
							key={link.href}
							aria-current={active === link.href ? "location" : undefined}
							className={cn(
								"rounded-full px-3 py-2 text-sm transition-colors",
								active === link.href ? "bg-[#46ec9d]/[0.08] font-medium text-[#46ec9d]" : "text-[#92a59b] hover:bg-white/[0.05] hover:text-[#eef6f1]"
							)}
							href={`/${link.href}`}
						>
							{link.label}
						</Link>
					))}
					<Link className="rounded-full px-3 py-2 text-sm text-[#92a59b] transition-colors hover:bg-white/[0.05] hover:text-[#eef6f1]" href={DOCS_HREF}>
						文档
					</Link>
				</div>
				<div className="ml-auto flex items-center gap-2 lg:ml-4">
					<a aria-label="GitHub 仓库" className="hidden h-10 items-center gap-2 rounded-full border border-white/10 px-3.5 text-sm text-[#eef6f1] transition-colors hover:border-[#46ec9d]/35 hover:text-[#46ec9d] sm:inline-flex" href={GITHUB_URL} rel="noreferrer" target="_blank">
						<GitHubMark />
						GitHub
					</a>
					<motion.a
						className="btn btn-primary hidden px-4 py-2.5 text-[13px] sm:inline-flex"
						href="/#usage"
						transition={{ damping: 26, stiffness: 400, type: "spring" }}
						whileHover={reduced ? undefined : { y: -1 }}
						whileTap={reduced ? undefined : { scale: 0.97 }}
					>
						开始使用
						<ArrowRight aria-hidden="true" className="size-3.5" />
					</motion.a>
					<MobileNav activeHref={active} />
				</div>
			</nav>
		</motion.header>
	);
}