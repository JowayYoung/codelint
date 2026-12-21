"use client";

import type { ReactElement, ReactNode } from "react";
import { cn } from "cn";
import { Check, Terminal } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";

const STEPS = ["AI 生成", "Codelint 校验", "自动修复", "复检通过"];

const RAW_LINES = [
	"import { helper } from './helper';",
	"import { format } from \"./format\";",
	"import { readFileSync } from 'node:fs';",
	"",
	"export function load(path: string): unknown {",
	"    // TODO",
	"    const raw = readFileSync(path, 'utf8');",
	"",
	"    const data: unknown = JSON.parse(raw);",
	"    return format(data, helper);",
	"}"
];

const CLEAN_LINES = [
	"import { readFileSync } from \"node:fs\";",
	"",
	"import { format } from \"./format\";",
	"import { helper } from \"./helper\";",
	"",
	"export function load(path: string): unknown {",
	"\tconst raw = readFileSync(path, \"utf8\");",
	"\tconst data: unknown = JSON.parse(raw);",
	"\treturn format(data, helper);",
	"}"
];

const PHASE_DURATIONS = [2000, 2500, 1900, 2300];
const PROGRESS = [10, 42, 74, 100];

function subscribeMotion(onChange: () => void): () => void {
	const query = window.matchMedia("(prefers-reduced-motion: reduce)");
	query.addEventListener("change", onChange);
	return () => {
		query.removeEventListener("change", onChange);
	};
}

function getMotionSnapshot(): boolean {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerMotionSnapshot(): boolean {
	return false;
}

function SuccessLine({ children }: { children: ReactNode }): ReactElement {
	return (
		<p className="flex items-center gap-1.5 text-[#46ec9d]">
			<Check aria-hidden="true" className="size-3.5 shrink-0" />
			{children}
		</p>
	);
}

export function LoopConsole(): ReactElement {
	const [phase, setPhase] = useState(0);
	const reducedMedia = useSyncExternalStore(subscribeMotion, getMotionSnapshot, getServerMotionSnapshot);
	const reduced = Boolean(useReducedMotion()) || reducedMedia;
	useEffect(() => {
		if (reduced) {
			return;
		}
		const timer = setTimeout(() => {
			setPhase(current => (current + 1) % PHASE_DURATIONS.length);
		}, PHASE_DURATIONS[phase]);
		return () => {
			clearTimeout(timer);
		};
	}, [phase, reduced]);
	const current = reduced ? 3 : phase;
	const isClean = current >= 2;
	const lines = isClean ? CLEAN_LINES : RAW_LINES;
	return (
		<div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#070d0a]/90 shadow-[0_30px_120px_-30px_rgba(70,236,157,0.35)] backdrop-blur">
			<div className="flex items-center gap-3 border-b border-white/[0.07] bg-white/[0.02] px-4 py-3">
				<span aria-hidden="true" className="flex gap-1.5">
					<span className="size-2.5 rounded-full bg-white/10"></span>
					<span className="size-2.5 rounded-full bg-white/10"></span>
					<span className="size-2.5 rounded-full bg-[#46ec9d]/70"></span>
				</span>
				<span className="flex items-center gap-1.5 font-mono text-[11px] text-[#92a59b]">
					<Terminal aria-hidden="true" className="size-3.5 text-[#46ec9d]/80" />
					Agent · Codelint Loop
				</span>
				<span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#46ec9d]">
					<span className="size-1.5 animate-pulse rounded-full bg-[#46ec9d]"></span>
					live
				</span>
			</div>
			<div className="grid grid-cols-4 gap-px border-b border-white/[0.07] bg-white/[0.06]">
				{STEPS.map((step, index) => (
					<div
						key={step}
						className={cn(
							"px-2 py-2.5 text-center font-mono text-[10px] tracking-wide transition-colors sm:text-[11px]",
							index === current && "bg-[#46ec9d]/[0.12] text-[#a8ffd5]",
							index < current && "bg-white/[0.02] text-[#92a59b]",
							index > current && "bg-[#070d0a] text-[#4b5c54]"
						)}
					>
						<span className="mr-1 opacity-60">0{index + 1}</span>
						{step}
					</div>
				))}
			</div>
			<div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2 font-mono text-[10px] uppercase tracking-widest">
				<span className="text-[#62746b]">src/agent-output.ts</span>
				<span className={cn(isClean ? "text-[#46ec9d]" : "text-[#ff8080]")}>{isClean ? "formatted" : "raw"}</span>
			</div>
			<AnimatePresence initial={false} mode="wait">
				<motion.pre
					key={isClean ? "clean" : "raw"}
					animate={{ opacity: 1 }}
					className="relative min-h-[262px] overflow-x-auto px-4 py-3.5 font-mono text-[11px] leading-[1.85] text-[#d7e5dd] sm:text-xs"
					exit={reduced ? undefined : { opacity: 0, transition: { duration: 0.12 } }}
					initial={reduced ? false : { opacity: 0.35 }}
					transition={{ duration: reduced ? 0 : 0.3 }}
				>
					<code>
						{lines.map((line, index) => <span key={index} className="block whitespace-pre">{line || " "}</span>)}
					</code>
					{current === 1 && <span aria-hidden="true" className="scan-line pointer-events-none absolute left-0 h-px w-full bg-[#46ec9d] shadow-[0_0_14px_2px_rgba(70,236,157,0.6)]"></span>}
				</motion.pre>
			</AnimatePresence>
			<div className="border-t border-white/[0.07] bg-black/30 px-4 py-3 font-mono text-[11px] leading-[1.9] sm:text-xs">
				<AnimatePresence initial={false} mode="wait">
					<motion.div
						key={current}
						animate={{ opacity: 1, y: 0 }}
						exit={reduced ? undefined : { opacity: 0, transition: { duration: 0.12 }, y: -4 }}
						initial={reduced ? false : { opacity: 0, y: 6 }}
						transition={{ duration: reduced ? 0 : 0.25 }}
					>
						{current === 0 && (
							<p className="text-[#92a59b]">
								<span className="text-[#46ec9d]">▸</span>
								{" AI 正在写入 src/agent-output.ts"}
								<span className="caret">▌</span>
							</p>
						)}
						{current >= 1 && (
							<p>
								<span className="text-[#62746b]">$</span>
								{" "}
								<span className="text-[#eaf3ee]">codelint -p src/agent-output.ts</span>
							</p>
						)}
						{current === 1 && <p className="mt-1 text-[#92a59b]">→ 正在运行 7 个校验器…</p>}
						{current === 2 && (
							<div className="mt-1">
								<SuccessLine>已自动修复 1 处</SuccessLine>
							</div>
						)}
						{current === 3 && (
							<div className="mt-1 grid">
								<SuccessLine>Eslint · Stylelint · Markdownlint · Jsonlint 通过</SuccessLine>
								<SuccessLine>Yamllint · Htmllint · Prettier · Format 通过</SuccessLine>
								<p className="mt-1 flex items-center gap-1.5 text-[#a8ffd5]">
									校验通过，未发现问题
									<span className="ml-1 rounded border border-[#46ec9d]/30 px-1.5 py-0.5 text-[10px] text-[#46ec9d]">exit 0</span>
								</p>
							</div>
						)}
						{current < 3 && <p className="mt-1 text-[#4b5c54]">…</p>}
					</motion.div>
				</AnimatePresence>
			</div>
			<div className="h-0.5 w-full bg-white/[0.05]">
				<motion.div
					animate={{ width: `${PROGRESS[current]}%` }}
					className="h-full bg-[#46ec9d]"
					initial={false}
					transition={reduced ? { duration: 0 } : { duration: 0.7, ease: "easeOut" }}
				/>
			</div>
		</div>
	);
}