"use client";

import type { ReactElement } from "react";
import { useEffect, useState } from "react";

interface CopyButtonProps {
	className?: string
	command: string
}

const BUTTON_CLASS = "group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left font-mono text-[13px] text-[#eaf3ee] transition-all hover:border-[#46ec9d]/40 hover:bg-[#46ec9d]/[0.06] active:translate-y-px sm:w-auto";

function CopyButton({ className, command }: CopyButtonProps): ReactElement {
	const [label, setLabel] = useState("复制");
	useEffect(() => {
		if (label === "复制") {
			return;
		}
		const timer = setTimeout(() => {
			setLabel("复制");
		}, 1600);
		return () => {
			clearTimeout(timer);
		};
	}, [label]);
	async function handleCopy(): Promise<void> {
		try {
			await navigator.clipboard.writeText(command);
			setLabel("已复制");
		} catch {
			setLabel("请手动复制");
		}
	}
	return (
		<button aria-label={`复制命令 ${command}`} className={className ? `${BUTTON_CLASS} ${className}` : BUTTON_CLASS} type="button" onClick={handleCopy}>
			<span className="select-none text-[#46ec9d]/70">$</span>
			<span className="min-w-0 select-none truncate">{command}</span>
			<span className="ml-auto flex shrink-0 items-center rounded-md border border-white/10 px-2 py-1 font-mono text-[10px] tracking-wider text-[#92a59b] transition-colors group-hover:border-[#46ec9d]/30 group-hover:text-[#46ec9d]">{label}</span>
		</button>
	);
}

export { CopyButton };