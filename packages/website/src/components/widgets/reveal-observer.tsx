"use client";

import { useEffect } from "react";

function RevealObserver(): null {
	useEffect(() => {
		const targets = document.querySelectorAll("[data-reveal]");
		if (!("IntersectionObserver" in window)) {
			for (const target of targets) {
				target.classList.add("is-in");
			}
			return;
		}
		const observer = new IntersectionObserver(
			entries => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						entry.target.classList.add("is-in");
						observer.unobserve(entry.target);
					}
				}
			},
			{ rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
		);
		for (const target of targets) {
			observer.observe(target);
		}
		return () => {
			observer.disconnect();
		};
	}, []);
	return null;
}

export { RevealObserver };