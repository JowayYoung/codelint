"use client";

import type { ReactElement } from "react";
import { cn } from "cn";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { Reveal, SectionHeading, usePrefersReducedMotion } from "@/components/widget";
import { FAQS } from "@/libs";

export function Faq(): ReactElement {
	const [open, setOpen] = useState<number | null>(null);
	const reduced = usePrefersReducedMotion();
	return (
		<section className="border-t border-white/[0.06] py-24 sm:py-32" id="faq">
			<div className="shell">
				<div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
					<div className="lg:col-span-4">
						<Reveal className="lg:sticky lg:top-28">
							<SectionHeading description="还没解决的疑问，欢迎到 GitHub 提 issue，或者直接发邮件。" index="08 / FAQ" title="常见问题" />
						</Reveal>
					</div>
					<div className="lg:col-span-8">
						<div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
							{FAQS.map((item, index) => {
								const isOpen = open === index;
								const panelId = `faq-panel-${index}`;
								const buttonId = `faq-button-${index}`;
								return (
									<div key={item.question} className="py-5">
										<button
											aria-controls={isOpen ? panelId : undefined}
											aria-expanded={isOpen}
											className="flex w-full cursor-pointer items-start justify-between gap-6 text-left text-[15px] font-medium text-[#eef6f1] transition-colors hover:text-[#a8ffd5] sm:text-base"
											id={buttonId}
											type="button"
											onClick={() => setOpen(isOpen ? null : index)}
										>
											<span>{item.question}</span>
											<motion.span
												animate={{ rotate: isOpen ? 45 : 0 }}
												className={cn(
													"mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
													isOpen ? "border-[#46ec9d]/50 bg-[#46ec9d]/10 text-[#46ec9d]" : "border-white/10 text-[#46ec9d]"
												)}
												transition={reduced ? { duration: 0 } : { damping: 30, stiffness: 500, type: "spring" }}
											>
												<Plus aria-hidden="true" className="size-3.5" />
											</motion.span>
										</button>
										<AnimatePresence initial={false}>
											{isOpen && (
												<motion.div
													key="content"
													animate={{ height: "auto", opacity: 1 }}
													aria-labelledby={buttonId}
													className="overflow-hidden"
													exit={reduced ? undefined : { height: 0, opacity: 0, transition: { duration: 0.22 } }}
													id={panelId}
													initial={reduced ? false : { height: 0, opacity: 0 }}
													role="region"
													transition={reduced ? { duration: 0 } : { height: { duration: 0.3, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.22 } }}
												>
													<p className="max-w-2xl pr-8 pt-3 text-sm leading-[1.85] text-[#92a59b]">{item.answer}</p>
												</motion.div>
											)}
										</AnimatePresence>
									</div>
								);
							})}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}