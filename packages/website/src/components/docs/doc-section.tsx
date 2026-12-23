import type { ReactElement, ReactNode } from "react";

interface DocSectionProps {
	children: ReactNode
	description?: ReactNode
	index?: string
	title: ReactNode
}

export function DocSection({ children, description, index, title }: DocSectionProps): ReactElement {
	return (
		<section className="border-t border-white/[0.06] py-12 first:border-t-0 first:pt-0">
			{index && <p className="eyebrow">{index}</p>}
			<h2 className="display mt-4 text-[1.6rem] text-[#eef6f1] sm:text-[1.9rem]">{title}</h2>
			{description && <p className="mt-4 max-w-2xl text-[15px] leading-[1.85] text-[#92a59b]">{description}</p>}
			<div className="mt-8">{children}</div>
		</section>
	);
}