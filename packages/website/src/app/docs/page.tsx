import type { Metadata } from "next";
import type { ReactElement } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { DocSection } from "../../components/docs";
import { CodePanel } from "../../components/widget";
import { CLI_INSTALL_COMMAND, CODE, DOCS_LINKS, SITE_URL } from "../../lib";

const TITLE = "文档 · Codelint";
const DESCRIPTION = "Codelint 完整文档：内置规则明细、命令行参考、Node API 与构建插件配置、VS Code 扩展用法，以及 AI 工作流接入方式。";

export const metadata: Metadata = {
	alternates: {
		canonical: `${SITE_URL}/docs`
	},
	description: DESCRIPTION,
	openGraph: {
		description: DESCRIPTION,
		title: TITLE,
		url: `${SITE_URL}/docs`
	},
	title: TITLE
};

const QUICK_START = [
	{ command: CLI_INSTALL_COMMAND, desc: "安装即拥有七个校验器与一份默认配置。", title: "安装" },
	{ command: "npx codelint init", desc: "按项目类型生成 codelint.config.ts / .js / .json / .yaml。", title: "生成配置" },
	{ command: "npx codelint", desc: "跑完 Check、Fix、Format，能修的当场写回文件。", title: "运行" }
];

const SCRIPT_SAMPLE = `{
  <span class="${CODE.string}">"scripts"</span>: {
    <span class="${CODE.string}">"lint"</span>: <span class="${CODE.string}">"codelint"</span>
  }
}`;

function DocsPage(): ReactElement {
	return (
		<div>
			<p className="eyebrow">Documentation</p>
			<h1 className="display mt-5 text-[2.1rem] text-[#eef6f1] sm:text-[2.6rem]">文档</h1>
			<p className="mt-5 max-w-2xl text-[15px] leading-[1.85] text-[#92a59b]">
				规则写死在包里，所以文档讲的是「它做了什么」，而不是「你该配什么」。下面四篇覆盖了从命令行到编辑器、再到 AI 助手的完整用法。
			</p>
			<div className="mt-10 grid gap-4 sm:grid-cols-2">
				{DOCS_LINKS.map(item => (
					<Link key={item.href} className="card card-hover flex flex-col p-6" href={item.href}>
						<h2 className="text-lg font-semibold text-[#eef6f1]">{item.label}</h2>
						<p className="mt-2 flex-1 text-sm leading-[1.8] text-[#92a59b]">{item.desc}</p>
						<span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#46ec9d]">
							打开
							<ArrowRight aria-hidden="true" className="size-3.5" />
						</span>
					</Link>
				))}
			</div>
			<DocSection description="三步就能跑起来。细节在「命令行参考」。" index="Quickstart" title="快速开始">
				<div className="grid gap-4">
					{QUICK_START.map((item, index) => (
						<div key={item.title} className="card p-5 sm:p-6">
							<div className="flex items-center gap-3">
								<span className="font-mono text-[11px] text-[#46ec9d]">0{index + 1}</span>
								<h3 className="text-base font-semibold text-[#eef6f1]">{item.title}</h3>
							</div>
							<div className="mt-3 overflow-x-auto rounded-lg border border-white/[0.07] bg-black/30 px-3.5 py-2.5 font-mono text-xs text-[#d7e5dd]">
								<span className="select-none text-[#46ec9d]/70">$ </span>
								<span className="whitespace-nowrap">{item.command}</span>
							</div>
							<p className="mt-3 text-sm leading-relaxed text-[#92a59b]">{item.desc}</p>
						</div>
					))}
				</div>
				<CodePanel className="mt-4" code={SCRIPT_SAMPLE} title="接进项目脚本" />
			</DocSection>
		</div>
	);
}

export default DocsPage;