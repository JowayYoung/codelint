import type { Metadata } from "next";
import type { ReactElement } from "react";
import { WandSparkles } from "lucide-react";

import { DocSection, DocTable } from "../../../components/docs";
import { CUSTOM_RULES, FILE_MAPPING, LINTERS, SITE_URL } from "../../../lib";

const TITLE = "规则明细 · Codelint";
const DESCRIPTION = "Codelint 内置的五条自研 Eslint 规则、七个校验器的完整职责，以及文件到校验器的归属规则与执行顺序。";

export const metadata: Metadata = {
	alternates: {
		canonical: `${SITE_URL}/docs/rules`
	},
	description: DESCRIPTION,
	openGraph: {
		description: DESCRIPTION,
		title: TITLE,
		url: `${SITE_URL}/docs/rules`
	},
	title: TITLE
};

function RulesPage(): ReactElement {
	return (
		<div>
			<p className="eyebrow">Built-in Rules</p>
			<h1 className="display mt-5 text-[2.1rem] text-[#eef6f1] sm:text-[2.6rem]">规则明细</h1>
			<p className="mt-5 max-w-2xl text-[15px] leading-[1.85] text-[#92a59b]">
				规则全部内置在包里，不读取项目里的任何 .eslintrc、.stylelintrc 或 .prettierrc，也不开放逐条开关。下面是全部自研规则与七个校验器的职责边界。
			</p>
			<DocSection description="五条自研 Eslint 规则，全部可自动修复。" index="01 / Custom Rules" title="自研规则">
				<div className="grid gap-3">
					{CUSTOM_RULES.map((rule, index) => (
						<div key={rule.name} className="flex flex-col gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-start sm:gap-6">
							<span className="font-mono text-[11px] text-[#7d8f86]">0{index + 1}</span>
							<h3 className="shrink-0 font-mono text-sm text-[#46ec9d] sm:w-[19rem]">{rule.name}</h3>
							<p className="min-w-0 flex-1 text-sm leading-relaxed text-[#92a59b]">{rule.desc}</p>
							<span className="inline-flex shrink-0 items-center gap-1 self-start rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[#7d8f86]">
								<WandSparkles aria-hidden="true" className="size-3" />
								auto-fix
							</span>
						</div>
					))}
				</div>
			</DocSection>
			<DocSection description="社区规则集 + 五条自研规则，一个 Lint 跑完所有校验器，输出与退出码统一。" index="02 / Linters" title="七个校验器">
				<DocTable
					caption="七个校验器的负责文件与职责"
					head={["校验器", "负责文件", "管什么"]}
					rows={LINTERS.map(linter => [linter.name, linter.files, linter.desc])}
				/>
			</DocSection>
			<DocSection description="同一个文件可以被多个校验器叠加处理，按固定顺序执行，最后由 Format 阶段统一兜底。" index="03 / Coverage" title="文件归属">
				<DocTable
					caption="文件类型与负责它的校验器"
					head={["文件类型", "校验器（执行顺序）"]}
					rows={FILE_MAPPING.map(item => [item.ext, item.linters])}
				/>
				<div className="mt-6 grid gap-4 sm:grid-cols-3">
					<div className="card p-5">
						<p className="font-mono text-2xl font-semibold text-[#eef6f1]">7</p>
						<p className="mt-1 text-xs text-[#7d8f86]">个校验器</p>
					</div>
					<div className="card p-5">
						<p className="font-mono text-2xl font-semibold text-[#eef6f1]">94</p>
						<p className="mt-1 text-xs text-[#7d8f86]">个扩展名由 Prettier 接管</p>
					</div>
					<div className="card p-5">
						<p className="font-mono text-2xl font-semibold text-[#eef6f1]">30</p>
						<p className="mt-1 text-xs text-[#7d8f86]">个文件名由 Prettier 接管</p>
					</div>
				</div>
				<p className="mt-4 text-sm leading-relaxed text-[#92a59b]">
					Prettier 只接管没有被其他校验器认领的文件，所以 .json、.md、.html 不会被它重复处理；全量名单见仓库里的 packages/core/src/base/match.ts。
				</p>
			</DocSection>
		</div>
	);
}

export default RulesPage;