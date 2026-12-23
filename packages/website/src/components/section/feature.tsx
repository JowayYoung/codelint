import type { ReactElement } from "react";
import { cn } from "cn";
import { Sparkles, WandSparkles } from "lucide-react";
import Link from "next/link";

import { API_INSTALL_COMMAND } from "../../lib";
import { Reveal, SectionHeading } from "../widget";

const TOOLS = ["htmllint", "stylelint", "eslint", "markdownlint", "jsonlint", "yamllint", "prettier"];

const CONFIG_SAMPLE = `<span class="text-[#7d8f86]">// codelint.config.ts</span>
<span class="text-[#b3a6ff]">export default</span> {
	eslint: { enable: <span class="text-[#46ec9d]">true</span>, ignores: [] },
	prettier: { enable: <span class="text-[#46ec9d]">true</span>, ignores: [] },
	stylelint: { enable: <span class="text-[#ff8080]">false</span> }
} <span class="text-[#b3a6ff]">satisfies</span> CodelintConfig;`;

const BUILTIN_RULES = [
	"codelint/aggregate-exports",
	"codelint/no-blank-lines-in-function",
	"codelint/no-comments",
	"codelint/sort-exports",
	"codelint/sort-imports"
];

const FIX_CHIPS = ["import 分组", "export 聚合", "tab 缩进", "双引号 / 分号", "去注释", "空行清理", "键名升序", "HTML 缩进"];

const CI_SAMPLE = `<span class="text-[#46ec9d]">✔ Eslint 通过</span>
<span class="text-[#ff8080]">✖ Stylelint 发现 2 个问题</span>
<span class="text-[#46ec9d]">✔ Markdownlint 通过</span>
<span class="text-[#46ec9d]">✔ Jsonlint 通过</span>
<span class="text-[#46ec9d]">✔ Yamllint 通过</span>
<span class="text-[#46ec9d]">✔ Htmllint 通过</span>
<span class="text-[#46ec9d]">✔ Prettier 通过</span>
<span class="text-[#46ec9d]">✔ Format 通过</span>
<span class="text-[#46ec9d]">✔ 已自动修复 5 处</span>
<span class="text-[#ff8080]">✖ 发现 2 个问题（2 个错误，0 个警告）</span>
<span class="text-[#7d8f86]">$ echo $?  →  1</span>`;

const API_SAMPLE = `<span class="text-[#b3a6ff]">import</span> { runCodelintText } <span class="text-[#b3a6ff]">from</span> <span class="text-[#ffd08a]">"@yangzw/codelint-api"</span>;

<span class="text-[#b3a6ff]">const</span> result = <span class="text-[#b3a6ff]">await</span> runCodelintText({
	cwd: process.cwd(),
	filePath: <span class="text-[#ffd08a]">"src/main.ts"</span>,
	text: source
});
result.content;  <span class="text-[#7d8f86]">→ 修复后的内容</span>
result.problems; <span class="text-[#7d8f86]">→ 剩余问题</span>`;

const ADOPTIONS = [
	{
		desc: "一份 SKILL.md 告诉 AI 何时运行校验、怎么读输出、怎么修到退出码 0。写完即校验，错误不跨会话。",
		meta: "@yangzw/codelint-skill",
		tag: "AI Skill",
		title: "把规矩交给 AI"
	},
	{
		desc: "一条 codelint 命令跑全部校验器，也可以单跑某一个，或指定文件与目录。",
		meta: "@yangzw/codelint-cli",
		tag: "CLI",
		title: "命令行"
	},
	{
		desc: "runCodelint 校验整个项目，runCodelintText 校验一段文本并拿回修复结果。",
		meta: "@yangzw/codelint-api",
		tag: "Node API",
		title: "程序化调用"
	},
	{
		desc: "构建前跑一遍全量校验，发现 error 直接中断构建；dev 阶段改文件实时校验。",
		meta: "@yangzw/codelint-vite",
		tag: "Vite",
		title: "Vite 插件"
	},
	{
		desc: "构建前全量校验，error 写入 compilation.errors 并让构建失败；dev/watch 阶段变更文件实时校验并写入 warnings。",
		meta: "@yangzw/codelint-webpack",
		tag: "webpack",
		title: "webpack 插件"
	},
	{
		desc: "打开即诊断，保存即修复，支持快速修复与行尾空格高亮，保存修复时一并清掉多余空白，一次保存合成一次撤销。",
		meta: "@yangzw/codelint-vscode",
		tag: "VS Code",
		title: "编辑器扩展"
	}
];

const COMPARE_HEAD = ["对比项", "Codelint", "Eslint + Prettier", "七个校验器分开装"];

const COMPARE_ROWS = [
	["要装的依赖", "1 个", "2 个", "7 个"],
	["要写的配置", "1 个", "2 个以上", "7 个"],
	["规则从哪来", "包内写死，不读项目配置", "读项目里的 .eslintrc / .prettierrc", "各自读各自的配置"],
	["跑一次要敲", "codelint", "eslint && prettier", "七条命令"],
	["退出码", "统一 0 / 1", "各是各的", "七种"],
	["版本对齐", "包内锁死，不用管", "自己对齐", "自己对齐"],
	["覆盖文件类型", "前端全链路", "主要是 ts / js", "看你装了哪几个"]
];

const PRE_CLASS = "mt-6 overflow-x-auto rounded-xl border border-white/[0.07] bg-black/30 p-4 font-mono text-[11px] leading-[1.9] text-[#cfe0d6]";

export function Feature(): ReactElement {
	return (
		<section className="relative py-24 sm:py-32" id="feature">
			<div className="shell">
				<SectionHeading description="分开装意味着七个配置文件、七套版本、七个升级节奏，还要在 CI 上适配七种输出。Codelint 把它们合成一个依赖、一个配置文件、一条命令。" index="03 / Capabilities" title={<>七个校验器，一个依赖，<span className="whitespace-nowrap text-[#46ec9d]">一套规矩</span></>} />
				<div className="mt-14 grid gap-4 lg:grid-cols-12">
					<Reveal as="article" className="card card-hover flex flex-col p-6 sm:p-8 lg:col-span-7">
						<h3 className="text-lg font-semibold tracking-tight text-[#eef6f1] sm:text-xl">只装一个包，七个校验器全到位</h3>
						<p className="mt-2 max-w-lg text-sm leading-[1.8] text-[#92a59b]">Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint、Prettier 以及它们的插件预设全部内置，不用单独安装，也不用处理版本冲突。</p>
						<div className="mt-6 rounded-xl border border-white/[0.07] bg-black/30 p-4 font-mono text-xs">
							<p className="text-[#92a59b]">
								<span className="text-[#46ec9d]">$</span>
								{" npm i -D @yangzw/codelint-cli"}
							</p>
							<div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
								{TOOLS.map(tool => (
									<span key={tool} className="flex items-center gap-2 text-[#cfe0d6]">
										<span className="size-1 rounded-full bg-[#46ec9d]"></span>
										{tool}
									</span>
								))}
							</div>
						</div>
					</Reveal>
					<Reveal as="article" className="card card-hover flex flex-col p-6 sm:p-8 lg:col-span-5" delay={0.06}>
						<h3 className="text-lg font-semibold tracking-tight text-[#eef6f1] sm:text-xl">一个配置文件，只有开关和忽略</h3>
						<p className="mt-2 text-sm leading-[1.8] text-[#92a59b]">每个校验器只有 enable 与 ignores 两个参数。段落缺失就不运行，写 enable: false 才关闭。</p>
						<pre className={cn(PRE_CLASS, "sm:text-xs")}>
							<code dangerouslySetInnerHTML={{ __html: CONFIG_SAMPLE }}></code>
						</pre>
					</Reveal>
					<Reveal as="article" className="card card-hover flex flex-col p-6 sm:p-8 lg:col-span-5" delay={0.04}>
						<h3 className="text-lg font-semibold tracking-tight text-[#eef6f1] sm:text-xl">规则写死在包里，改不了也漂不了</h3>
						<p className="mt-2 text-sm leading-[1.8] text-[#92a59b]">Stylelint、Eslint、Prettier 的规则与格式化配置全部内置，不读取你机器上的任何 .eslintrc / .prettierrc，团队之间没有配置漂移。</p>
						<div className="mt-6 grid gap-1.5 font-mono text-[11px]">
							{BUILTIN_RULES.map(rule => (
								<span key={rule} className="flex items-center gap-2 text-[#46ec9d]/85">
									<span aria-hidden="true" className="text-[#7d8f86]">+</span>
									{rule}
								</span>
							))}
						</div>
					</Reveal>
					<Reveal as="article" className="card card-hover flex flex-col p-6 sm:p-8 lg:col-span-7" delay={0.08}>
						<h3 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-[#eef6f1] sm:text-xl">
							<WandSparkles aria-hidden="true" className="size-5 text-[#46ec9d]" />
							顺手修复，直接写回磁盘
						</h3>
						<p className="mt-2 max-w-lg text-sm leading-[1.8] text-[#92a59b]">能自动改的问题当场修复并回写，只把需要判断的问题留给人。</p>
						<div className="mt-6 flex flex-wrap gap-2">
							{FIX_CHIPS.map(chip => <span key={chip} className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-[#cfe0d6]">{chip}</span>)}
						</div>
					</Reveal>
					<Reveal as="article" className="card card-hover flex flex-col p-6 sm:p-8 lg:col-span-7" delay={0.04}>
						<h3 className="text-lg font-semibold tracking-tight text-[#eef6f1] sm:text-xl">统一输出，退出码能接 CI</h3>
						<p className="mt-2 max-w-lg text-sm leading-[1.8] text-[#92a59b]">七个校验器输出风格一致，没有 error 退出码为 0，否则为 1。接进流水线或 pre-commit，不用再为不同工具各写一套解析。</p>
						<pre className={cn(PRE_CLASS, "sm:text-xs")}>
							<code dangerouslySetInnerHTML={{ __html: CI_SAMPLE }}></code>
						</pre>
					</Reveal>
					<Reveal as="article" className="card card-hover flex flex-col p-6 sm:p-8 lg:col-span-5" delay={0.08}>
						<h3 className="text-lg font-semibold tracking-tight text-[#eef6f1] sm:text-xl">文本级 API，编辑器同款能力</h3>
						<p className="mt-2 text-sm leading-[1.8] text-[#92a59b]">传入一段文本，返回修复后的内容与剩余问题。VS Code 扩展就构建在这层接口上。</p>
						<div className="mt-6 rounded-xl border border-white/[0.07] bg-black/30 p-4 font-mono text-xs">
							<p className="text-[#92a59b]">
								<span className="text-[#46ec9d]">$</span>
								{" "}
								{API_INSTALL_COMMAND}
							</p>
						</div>
						<pre className={cn(PRE_CLASS, "mt-4")}>
							<code dangerouslySetInnerHTML={{ __html: API_SAMPLE }}></code>
						</pre>
					</Reveal>
				</div>
				<Reveal className="mt-16" delay={0.04}>
					<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
						<div>
							<p className="eyebrow">对比 / Comparison</p>
							<h3 className="display mt-4 text-2xl text-[#eef6f1] sm:text-3xl">分开装 vs 收进一个依赖</h3>
						</div>
						<p className="max-w-md text-sm leading-relaxed text-[#92a59b]">差别不在于装了几个工具，而在于规则、配置与输出能不能收成一份。</p>
					</div>
					<div className="mt-8 overflow-hidden rounded-2xl border border-white/[0.08]">
						<div className="overflow-x-auto">
							<table className="w-full min-w-[760px] border-collapse text-left text-sm">
								<caption className="sr-only">Codelint 与分开安装校验器的对比</caption>
								<thead>
									<tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-[0.16em] text-[#7d8f86]">
										{COMPARE_HEAD.map((label, index) => (
											<th key={label} className="px-5 py-3 font-normal" scope="col">
												{index === 1 ? <span className="text-[#46ec9d]">{label}</span> : label}
											</th>
										))}
									</tr>
								</thead>
								<tbody>
									{COMPARE_ROWS.map(row => (
										<tr key={row[0]} className="border-b border-white/[0.05] transition-colors last:border-0 hover:bg-white/[0.02]">
											{row.map((cell, index) => (
												<td key={index} className="px-5 py-4 align-top text-[13px] leading-relaxed text-[#92a59b]">
													{index === 0
														? <span className="font-medium text-[#eef6f1]">{cell}</span>
														: index === 1
															? <span className="text-[#46ec9d]">{cell}</span>
															: cell}
												</td>
											))}
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>
				</Reveal>
				<div className="mt-20">
					<Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
						<div>
							<p className="eyebrow">六种形态 / Integrations</p>
							<h3 className="display mt-4 text-2xl text-[#eef6f1] sm:text-3xl">不管你怎么写，它都在场。</h3>
						</div>
						<p className="max-w-md text-sm leading-relaxed text-[#92a59b]">命令行、Node API、Vite 插件、webpack 插件、VS Code 扩展与 AI Skill，共用同一套规则、同一份配置、同一种输出。</p>
					</Reveal>
					<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{ADOPTIONS.map((item, index) => (
							<Reveal key={item.tag} as="article" className={cn("card card-hover flex flex-col p-5 sm:p-6", index === 0 && "card-featured")} delay={index * 0.05}>
								<div className="flex items-center justify-between gap-3">
									<span className={cn("font-mono text-[10px] uppercase tracking-[0.18em]", index === 0 ? "text-[#46ec9d]" : "text-[#7d8f86]")}>{item.tag}</span>
									{index === 0 && (
										<span className="flex items-center gap-1 rounded-full border border-[#46ec9d]/30 px-2 py-0.5 font-mono text-[10px] text-[#46ec9d]">
											<Sparkles aria-hidden="true" className="size-3" />
											为 AI 而生
										</span>
									)}
								</div>
								<h4 className="mt-4 text-base font-semibold text-[#eef6f1]">{item.title}</h4>
								<p className="mt-2 flex-1 text-sm leading-[1.75] text-[#92a59b]">{item.desc}</p>
								<p className="mt-4 font-mono text-[11px] text-[#7d8f86]">{item.meta}</p>
							</Reveal>
						))}
					</div>
					<Reveal className="mt-6 flex flex-col items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 py-4 sm:flex-row sm:items-center sm:justify-between" delay={0.08}>
						<p className="text-sm text-[#92a59b]">想看每种形态的完整用法与配置项？</p>
						<Link className="btn btn-ghost group px-4 py-2 text-[13px]" href="/docs/plugins">
							插件与编辑器
						</Link>
					</Reveal>
				</div>
			</div>
		</section>
	);
}