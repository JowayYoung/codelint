import type { ReactElement, ReactNode } from "react";

interface SectionHeadingProps {
	description?: ReactNode
	index: string
	title: ReactNode
}

function SectionHeading({ description, index, title }: SectionHeadingProps): ReactElement {
	return (
		<div className="max-w-3xl" data-reveal>
			<p className="eyebrow">{index}</p>
			<h2 className="display mt-5 text-[1.9rem] text-[#eef6f1] sm:text-4xl lg:text-[2.85rem]">{title}</h2>
			{description && <p className="mt-5 max-w-2xl text-[15px] leading-[1.85] text-[#92a59b] sm:text-base">{description}</p>}
		</div>
	);
}

export { SectionHeading };