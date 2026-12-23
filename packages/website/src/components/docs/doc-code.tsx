import type { ReactElement } from "react";
import { cn } from "cn";

interface DocCodeProps {
	className?: string
	code: string
	title?: string
}

export function DocCode({ className, code, title }: DocCodeProps): ReactElement {
	return (
		<div className={cn("overflow-hidden rounded-xl border border-white/[0.08] bg-[#070d0a]/90", className)}>
			{title && (
				<div className="border-b border-white/[0.06] bg-white/[0.02] px-4 py-2.5 font-mono text-[11px] text-[#7d8f86]">
					{title}
				</div>
			)}
			<pre className="overflow-x-auto px-4 py-4 font-mono text-xs leading-[1.85] text-[#cfe0d6] sm:text-[13px]">
				<code className="whitespace-pre">{code}</code>
			</pre>
		</div>
	);
}