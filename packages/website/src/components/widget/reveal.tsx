"use client";

import type { ReactElement, ReactNode } from "react";
import { motion } from "motion/react";

import { usePrefersReducedMotion } from "./use-reduced-motion";

const TAGS = {
	article: motion.article,
	div: motion.div,
	h1: motion.h1,
	h2: motion.h2,
	h3: motion.h3,
	li: motion.li,
	ol: motion.ol,
	p: motion.p,
	span: motion.span,
	ul: motion.ul
};

type RevealTag = keyof typeof TAGS;

interface RevealProps {
	as?: RevealTag
	children: ReactNode
	className?: string
	delay?: number
	y?: number
}

function Reveal({ as = "div", children, className, delay = 0, y = 18 }: RevealProps): ReactElement {
	const reduced = usePrefersReducedMotion();
	const Component = TAGS[as] as typeof motion.div;
	const initial = reduced ? false : { opacity: 0, y };
	const transition = reduced ? { duration: 0 } : { delay, duration: 0.7, ease: [0.16, 1, 0.3, 1] as const };
	return (
		<Component className={className} initial={initial} transition={transition} viewport={{ margin: "0px 0px -10% 0px", once: true }} whileInView={{ opacity: 1, y: 0 }}>
			{children}
		</Component>
	);
}

export type { RevealProps, RevealTag };
export { Reveal };