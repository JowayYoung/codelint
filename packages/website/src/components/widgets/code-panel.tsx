import type { ReactElement, ReactNode } from "react";

interface CodePanelProps {
	className?: string
	code: string
	title?: ReactNode
}

const PANEL_CLASS = "overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900";
const PRE_CLASS = "overflow-x-auto px-4 py-4 font-mono text-xs leading-[1.7] sm:text-[13px]";

function CodePanel({ className = PANEL_CLASS, code, title }: CodePanelProps): ReactElement {
	return (
		<div className={className}>
			{title && (
				<div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-2.5 font-mono text-xs text-zinc-500 dark:border-zinc-800">
					{title}
				</div>
			)}
			<pre className={PRE_CLASS}>
				<code dangerouslySetInnerHTML={{ __html: code }} />
			</pre>
		</div>
	);
}

export { CodePanel };