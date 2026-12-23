import type { ReactElement, ReactNode } from "react";
import { cn } from "cn";

interface DocTableProps {
	caption: string
	className?: string
	head: string[]
	rows: ReactNode[][]
}

export function DocTable({ caption, className, head, rows }: DocTableProps): ReactElement {
	return (
		<div className={cn("overflow-hidden rounded-2xl border border-white/[0.08]", className)}>
			<div className="overflow-x-auto">
				<table className="w-full min-w-[640px] border-collapse text-left text-sm">
					<caption className="sr-only">{caption}</caption>
					<thead>
						<tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-[0.16em] text-[#7d8f86]">
							{head.map(label => (
								<th key={label} className="px-5 py-3 font-normal" scope="col">
									{label}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rows.map((row, rowIndex) => (
							<tr key={rowIndex} className="border-b border-white/[0.05] transition-colors last:border-0 hover:bg-white/[0.02]">
								{row.map((cell, index) => (
									<td key={index} className="px-5 py-4 align-top text-[13px] leading-relaxed text-[#92a59b]">
										{cell}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}