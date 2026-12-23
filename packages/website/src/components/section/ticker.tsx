"use client";

import type { ReactElement } from "react";
import { cn } from "cn";
import { Pause, Play } from "lucide-react";
import { useState } from "react";

const TOOLS = ["HTMLLINT", "STYLELINT", "ESLINT", "MARKDOWNLINT", "JSONLINT", "YAMLLINT", "PRETTIER"];
const COVERAGE = ["TYPESCRIPT", "JAVASCRIPT", "JSX / TSX", "VUE", "CSS / SCSS / LESS", "HTML", "MARKDOWN", "JSON / JSONC", "YAML", "JSON5", "GRAPHQL", "HANDLEBARS"];

export function Ticker(): ReactElement {
	const [paused, setPaused] = useState(false);
	return (
		<section aria-label="支持的工具与文件类型" className="relative border-y border-white/[0.07] bg-white/[0.015] py-7">
			<button
				aria-pressed={paused}
				className="absolute right-3 top-1/2 z-10 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#050807]/80 text-[#7d8f86] backdrop-blur transition-colors hover:border-[#46ec9d]/40 hover:text-[#46ec9d] sm:right-5"
				type="button"
				onClick={() => setPaused(value => !value)}
			>
				{paused ? <Play aria-hidden="true" className="size-3.5" /> : <Pause aria-hidden="true" className="size-3.5" />}
				<span className="sr-only">{paused ? "播放滚动内容" : "暂停滚动内容"}</span>
			</button>
			<div className="marquee-mask">
				<div className={cn("marquee-track items-center", paused && "marquee-paused")}>
					{[0, 1].map(copy => (
						<div key={copy} aria-hidden={copy === 1 ? "true" : undefined} className="flex shrink-0 items-center">
							{TOOLS.map(tool => (
								<span key={`${copy}-${tool}`} className="flex items-center">
									<span className="px-6 font-mono text-xl font-semibold tracking-tight text-white/30 transition-colors hover:text-[#46ec9d] sm:px-8 sm:text-2xl">{tool}</span>
									<span aria-hidden="true" className="font-mono text-sm text-[#46ec9d]/50">/</span>
								</span>
							))}
						</div>
					))}
				</div>
			</div>
			<div className="marquee-mask mt-5">
				<div className={cn("marquee-track marquee-track-reverse items-center", paused && "marquee-paused")}>
					{[0, 1].map(copy => (
						<div key={copy} aria-hidden={copy === 1 ? "true" : undefined} className="flex shrink-0 items-center">
							{COVERAGE.map(item => (
								<span key={`${copy}-${item}`} className="flex items-center">
									<span className="px-5 font-mono text-[11px] tracking-[0.18em] text-[#7d8f86]">{item}</span>
									<span aria-hidden="true" className="size-1 rotate-45 bg-[#46ec9d]/25"></span>
								</span>
							))}
						</div>
					))}
				</div>
			</div>
		</section>
	);
}