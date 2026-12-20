import type { ReactElement } from "react";

import { FixTabs, Reveal, SectionHeading } from "../widgets";

function Showcase(): ReactElement {
	return (
		<section className="border-y border-white/[0.06] bg-white/[0.015] py-24 sm:py-32" id="autofix">
			<div className="shell">
				<SectionHeading description="校验即修复：能自动改的问题当场回写磁盘，只把真正需要判断的留给人。下面四种文件，都是真实跑出来的前后对比。" index="04 / Autofix" title={<>不用教 AI 怎么写，<span className="whitespace-nowrap text-[#46ec9d]">直接把它改对</span></>} />
				<Reveal className="mt-12" delay={0.05}>
					<FixTabs />
				</Reveal>
			</div>
		</section>
	);
}

export { Showcase };