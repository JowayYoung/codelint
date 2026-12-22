"use client";

import type { ReactElement } from "react";
import { cn } from "cn";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

import { usePrefersReducedMotion } from "./use-reduced-motion";

interface CopyButtonProps {
	className?: string
	command: string
}

type CopyStatus = "idle" | "copied" | "failed";

const STATUS_TEXT: Record<CopyStatus, string> = {
	copied: "已复制",
	failed: "请手动复制",
	idle: "复制"
};

const STATUS_ICON = {
	copied: Check,
	failed: TriangleAlert,
	idle: Copy
} as const;

export function CopyButton({ className, command }: CopyButtonProps): ReactElement {
	const [status, setStatus] = useState<CopyStatus>("idle");
	const reduced = usePrefersReducedMotion();
	useEffect(() => {
		if (status === "idle") {
			return;
		}
		const timer = setTimeout(() => {
			setStatus("idle");
		}, 1600);
		return () => {
			clearTimeout(timer);
		};
	}, [status]);
	async function handleCopy(): Promise<void> {
		try {
			await navigator.clipboard.writeText(command);
			setStatus("copied");
		} catch {
			setStatus("failed");
		}
	}
	const Icon = STATUS_ICON[status];
	return (
		<motion.button
			aria-label={`复制命令 ${command}`}
			className={cn(
				"group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left font-mono text-[13px] text-[#eaf3ee] transition-colors hover:border-[#46ec9d]/40 hover:bg-[#46ec9d]/[0.06] active:translate-y-px sm:w-auto",
				className
			)}
			type="button"
			whileTap={reduced ? undefined : { scale: 0.985 }}
			onClick={handleCopy}
		>
			<span className="select-none text-[#46ec9d]/70">$</span>
			<span className="min-w-0 select-none truncate">{command}</span>
			<span className="ml-auto flex shrink-0 items-center rounded-md border border-white/10 px-2 py-1 font-mono text-[10px] tracking-wider text-[#92a59b] transition-colors group-hover:border-[#46ec9d]/30 group-hover:text-[#46ec9d]">
				<AnimatePresence initial={false} mode="wait">
					<motion.span
						key={status}
						animate={{ opacity: 1, y: 0 }}
						className="flex items-center gap-1"
						exit={reduced ? undefined : { opacity: 0, y: -4 }}
						initial={reduced ? false : { opacity: 0, y: 4 }}
						transition={{ duration: reduced ? 0 : 0.16 }}
					>
						<Icon aria-hidden="true" className="size-3" />
						{STATUS_TEXT[status]}
					</motion.span>
				</AnimatePresence>
			</span>
		</motion.button>
	);
}