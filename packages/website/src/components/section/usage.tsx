import type { ReactElement } from "react";
import { ArrowRight } from "lucide-react";

import { CodePanel, Reveal, SectionHeading } from "../widget";

const STEPS = [
	{
		command: "npm i -D @yangzw/codelint-cli",
		desc: "安装即拥有一个 Lint（七个校验器）与一份默认配置，不需要再单独装 Eslint、Prettier 或任何插件。",
		step: "01",
		title: "安装"
	},
	{
		command: "npx codelint init",
		desc: "按项目类型生成 codelint.config.ts / .js / .json / .yaml；已有配置不会被覆盖。",
		step: "02",
		title: "生成配置"
	},
	{
		command: "npx codelint",
		desc: "跑完一个 Lint 的 Check、Fix 与 Format 并自动修复回写；也可以只跑一个，例如 npx codelint eslint src/main.ts。",
		step: "03",
		title: "运行"
	}
];

const SUBCOMMANDS = ["eslint", "stylelint", "markdownlint", "jsonlint", "yamllint", "htmllint", "prettier"];
const OPTIONS = ["-p --plain", "-q --quiet", "-c --config <file>", "-r --root <dir>"];

const TERMINAL_SAMPLE = `<span class="text-[#92a59b]">$</span> <span class="text-[#eaf3ee]">npx codelint -p src/agent.ts</span>

<span class="text-[#b3a6ff]">src/agent.ts</span>
  <span class="text-[#62746b]">6:8</span>   <span class="text-[#ff8080]">error</span>  <span class="text-[#d7e5dd]">Missing return type on function.</span>  <span class="text-[#62746b]">@typescript-eslint/explicit-function-return-type</span>
  <span class="text-[#62746b]">7:13</span>  <span class="text-[#ff8080]">error</span>  <span class="text-[#d7e5dd]">Unexpected any. Specify a different type.</span>  <span class="text-[#62746b]">@typescript-eslint/no-explicit-any</span>

<span class="text-[#ff8080]">✖ Eslint 发现 2 个问题</span>
<span class="text-[#46ec9d]">✔ Stylelint 通过</span>
<span class="text-[#46ec9d]">✔ Markdownlint 通过</span>
<span class="text-[#46ec9d]">✔ Jsonlint 通过</span>
<span class="text-[#46ec9d]">✔ Yamllint 通过</span>
<span class="text-[#46ec9d]">✔ Htmllint 通过</span>
<span class="text-[#46ec9d]">✔ Prettier 通过</span>
<span class="text-[#46ec9d]">✔ Format 通过</span>
<span class="text-[#46ec9d]">✔ 已自动修复 1 处</span>
<span class="text-[#ff8080]">✖ 发现 2 个问题（2 个错误，0 个警告）</span>`;

export function Usage(): ReactElement {
	return (
		<section className="relative py-24 sm:py-32" id="usage">
			<div className="shell">
				<SectionHeading description="装一个依赖，生成一个配置文件，然后把命令接进项目脚本。没有复杂的初始化，也没有一堆要背的选项。" index="05 / Quickstart" title={<>三步接入，<span className="whitespace-nowrap text-[#46ec9d]">一条命令收尾</span></>} />
				<div className="mt-12 grid gap-6 lg:grid-cols-12">
					<ol className="grid min-w-0 gap-4 lg:col-span-6">
						{STEPS.map((item, index) => (
							<Reveal key={item.step} as="li" className="card p-5 sm:p-6" delay={index * 0.08}>
								<div className="flex items-center gap-3">
									<span className="font-mono text-[11px] text-[#46ec9d]">{item.step}</span>
									<h3 className="text-base font-semibold text-[#eef6f1]">{item.title}</h3>
								</div>
								<div className="mt-3 flex items-center gap-2 overflow-x-auto rounded-lg border border-white/[0.07] bg-black/30 px-3.5 py-2.5 font-mono text-xs text-[#d7e5dd]">
									<span className="select-none text-[#46ec9d]/70">$</span>
									<span className="whitespace-nowrap">{item.command}</span>
								</div>
								<p className="mt-3 text-sm leading-relaxed text-[#92a59b]">{item.desc}</p>
							</Reveal>
						))}
					</ol>
					<Reveal className="min-w-0 lg:col-span-6" delay={0.12}>
						<div className="lg:sticky lg:top-28">
							<CodePanel code={TERMINAL_SAMPLE} title="~/projects/app — zsh" />
							<div className="mt-4 grid gap-3 sm:grid-cols-2">
								<div className="card p-4">
									<p className="mono-label">单跑一个</p>
									<div className="mt-3 flex flex-wrap gap-1.5">
										{SUBCOMMANDS.map(item => <span key={item} className="rounded-md border border-white/[0.08] bg-white/[0.02] px-2 py-1 font-mono text-[11px] text-[#cfe0d6]">{item}</span>)}
									</div>
								</div>
								<div className="card p-4">
									<p className="mono-label">常用选项</p>
									<div className="mt-3 flex flex-wrap gap-1.5">
										{OPTIONS.map(item => <span key={item} className="rounded-md border border-white/[0.08] bg-white/[0.02] px-2 py-1 font-mono text-[11px] text-[#cfe0d6]">{item}</span>)}
									</div>
								</div>
							</div>
							<p className="mt-4 text-sm leading-relaxed text-[#92a59b]">没有 error 时退出码为 0，否则为 1。直接接进 CI 或 pre-commit，不用额外适配。</p>
						</div>
					</Reveal>
				</div>
				<Reveal className="mt-10 flex flex-col items-start gap-3 rounded-xl border border-[#46ec9d]/20 bg-[#46ec9d]/[0.04] px-5 py-4 sm:flex-row sm:items-center sm:justify-between" delay={0.08}>
					<p className="text-sm text-[#cfe6d9]">想让 AI 写完就自动跑完这三步？装一个 Skill 就行。</p>
					<a className="btn btn-ghost group px-4 py-2 text-[13px]" href="#loop">
						查看 AI 闭环
						<ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
					</a>
				</Reveal>
			</div>
		</section>
	);
}