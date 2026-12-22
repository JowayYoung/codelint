"use client";

import type { ReactElement } from "react";
import { ArrowUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

import { usePrefersReducedMotion } from "./use-reduced-motion";

const VISIBLE_SCREENS = 1.5;

export function BackToTop(): ReactElement {
	const [visible, setVisible] = useState(false);
	const reduced = usePrefersReducedMotion();
	useEffect(() => {
		let frame = 0;
		function sync(): void {
			frame = 0;
			setVisible(window.scrollY > window.innerHeight * VISIBLE_SCREENS);
		}
		function schedule(): void {
			if (frame !== 0) {
				return;
			}
			frame = requestAnimationFrame(sync);
		}
		schedule();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		return () => {
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			if (frame !== 0) {
				cancelAnimationFrame(frame);
			}
		};
	}, []);
	function handleClick(): void {
		window.scrollTo({ behavior: reduced ? "auto" : "smooth", top: 0 });
	}
	return (
		<AnimatePresence initial={false}>
			{visible && (
				<motion.button
					animate={{ opacity: 1, scale: 1, y: 0 }}
					aria-label="返回顶部"
					className="fixed bottom-5 right-5 z-40 flex size-11 cursor-pointer items-center justify-center rounded-full border border-[#46ec9d]/30 bg-[#0a110e]/90 text-[#46ec9d] shadow-[0_14px_40px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-colors hover:border-[#46ec9d]/60 hover:bg-[#46ec9d] hover:text-[#04110b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#46ec9d]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050807] sm:bottom-8 sm:right-8 sm:size-12"
					exit={reduced ? undefined : { opacity: 0, scale: 0.8, y: 10 }}
					initial={reduced ? false : { opacity: 0, scale: 0.8, y: 10 }}
					transition={reduced ? { duration: 0 } : { damping: 22, stiffness: 320, type: "spring" }}
					type="button"
					whileTap={reduced ? undefined : { scale: 0.92 }}
					onClick={handleClick}
				>
					<ArrowUp aria-hidden="true" className="size-4.5" />
				</motion.button>
			)}
		</AnimatePresence>
	);
}