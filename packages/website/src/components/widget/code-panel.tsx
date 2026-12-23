import type { ReactElement, ReactNode } from "react";
import { cn } from "cn";

interface CodePanelProps {
	className?: string
	code: string
	title?: ReactNode
}

const PANEL_CLASS = "overflow-hidden rounded-xl border border-white/[0.08] bg-[#070d0a]/90";
const PRE_CLASS = "whitespace-pre-wrap break-words px-4 py-4 font-mono text-xs leading-[1.8] text-[#cfe0d6] sm:px-5 sm:text-[13px]";

export function CodePanel({ className, code, title }: CodePanelProps): ReactElement {
	return (
		<div className={cn(PANEL_CLASS, className)}>
			{title && (
				<div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-4 py-2.5 font-mono text-[11px] text-[#7d8f86]">
					<span aria-hidden="true" className="flex gap-1.5">
						<span className="size-2 rounded-full bg-white/15"></span>
						<span className="size-2 rounded-full bg-white/15"></span>
						<span className="size-2 rounded-full bg-[#46ec9d]/60"></span>
					</span>
					<span className="ml-1 min-w-0 truncate">{title}</span>
				</div>
			)}
			<pre className={PRE_CLASS}>
				<code dangerouslySetInnerHTML={{ __html: code }}></code>
			</pre>
		</div>
	);
}