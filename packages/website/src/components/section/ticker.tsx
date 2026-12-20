import type { ReactElement } from "react";

const TOOLS = ["HTMLLINT", "STYLELINT", "ESLINT", "MARKDOWNLINT", "JSONLINT", "YAMLLINT", "PRETTIER"];
const COVERAGE = ["TYPESCRIPT", "JAVASCRIPT", "JSX / TSX", "VUE", "CSS / SCSS / LESS", "HTML", "MARKDOWN", "JSON / JSONC", "YAML", "JSON5", "GRAPHQL", "MDX"];

function Ticker(): ReactElement {
	return (
		<section aria-label="支持的工具与文件类型" className="relative border-y border-white/[0.07] bg-white/[0.015] py-7">
			<div className="marquee-mask">
				<div className="marquee-track items-center">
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
				<div className="marquee-track marquee-track-reverse items-center">
					{[0, 1].map(copy => (
						<div key={copy} aria-hidden={copy === 1 ? "true" : undefined} className="flex shrink-0 items-center">
							{COVERAGE.map(item => (
								<span key={`${copy}-${item}`} className="flex items-center">
									<span className="px-5 font-mono text-[11px] tracking-[0.18em] text-[#62746b]">{item}</span>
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

export { Ticker };