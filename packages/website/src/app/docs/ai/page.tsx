import type { Metadata } from "next";
import type { ReactElement } from "react";
import Link from "next/link";

import { DocSection } from "../../../components/docs";
import { CodePanel } from "../../../components/widget";
import { CODE, SITE_URL, SKILL_INSTALL_COMMAND } from "../../../lib";

const TITLE = "AI 工作流 · Codelint";
const DESCRIPTION = "用 @yangzw/codelint-skill 让 AI 写完代码后自己校验、自动修复、复检到退出码 0，让错误不跨会话。";

export const metadata: Metadata = {
	alternates: {
		canonical: `${SITE_URL}/docs/ai`
	},
	description: DESCRIPTION,
	openGraph: {
		description: DESCRIPTION,
		title: TITLE,
		url: `${SITE_URL}/docs/ai`
	},
	title: TITLE
};

const LOOP_STEPS = [
	{ body: "SKILL.md 写清缩进、引号、import / export 排序、无注释等内置风格，AI 一次写对，少走校验往返。", tag: "READ", title: "写之前：把规矩交给 AI" },
	{ body: "本次会话的代码全部写完后，统一执行 node_modules/.bin/codelint -p <改动文件>。不每写一个文件就跑一遍，把时间留给真正的问题。", tag: "RUN", title: "写完后：一条命令跑完" },
	{ body: "import / export 排序与聚合、缩进引号分号、函数体空行、CSS 属性排序、JSON / YAML 键排序、HTML 缩进，都会就地写回磁盘。", tag: "FIX", title: "先自动修复能改的" },
	{ body: "输出里剩下的就是需要判断的问题。AI 逐条修完再跑，直到「校验通过，未发现问题」。错误不跨会话，代码不跨代腐烂。", tag: "VERIFY", title: "复检到退出码为 0" }
];

const SKILL_SAMPLE = `<span class="${CODE.comment}">---</span>
<span class="${CODE.keyword}">name</span>: codelint
<span class="${CODE.keyword}">description</span>: 写完代码后用 Codelint 校验并修复
<span class="${CODE.comment}">---</span>

<span class="${CODE.keyword}">## 核心循环</span>
1. 本次会话的代码全部写完后统一执行
   <span class="${CODE.string}">node_modules/.bin/codelint -p &lt;改动文件&gt;</span>
2. 自动修复已就地写回磁盘
3. 逐条修复剩余问题并复检
4. 退出码为 0 才算完成`;

const INSTALL_SAMPLE = `<span class="${CODE.ok}">$</span> ${SKILL_INSTALL_COMMAND}

<span class="${CODE.comment}"># Claude Code：放到项目的技能目录</span>
<span class="${CODE.ok}">$</span> mkdir -p .claude/skills/codelint
<span class="${CODE.ok}">$</span> cp node_modules/@yangzw/codelint-skill/SKILL.md .claude/skills/codelint/SKILL.md`;

const OUTPUT_SAMPLE = `<span class="${CODE.keyword}">src/main.ts</span>
  <span class="${CODE.comment}">12:5</span>   <span class="${CODE.error}">error</span>   <span class="${CODE.text}">Unexpected var, use let or const instead</span>   <span class="${CODE.comment}">no-var</span>`;

const PITFALLS = [
	{ body: "配置文件是逐级向上查找到的，在子目录运行也会命中上层配置。需要固定根目录时用 -r。", title: "配置会向上查找" },
	{ body: "各类 lockfile 永远不参与校验与格式化；package.json 会参与，但字段保持原顺序不重排。", title: "有些文件不参与" },
	{ body: "项目存在 tsconfig.json 且文件被其收录时才会开启类型感知规则，否则自动降级，不会报解析错误。", title: "类型感知按需开启" },
	{ body: "校验只覆盖格式与静态可检问题，不能替代类型检查、测试和逻辑审查。", title: "它不是类型检查" }
];

function AiPage(): ReactElement {
	return (
		<div>
			<p className="eyebrow">AI Workflow</p>
			<h1 className="display mt-5 text-[2.1rem] text-[#eef6f1] sm:text-[2.6rem]">AI 工作流</h1>
			<p className="mt-5 max-w-2xl text-[15px] leading-[1.85] text-[#92a59b]">
				AI 不缺写代码的能力，缺的是一个写完之后的强制反馈。SKILL.md 就是这份反馈：告诉它什么时候跑校验、怎么读输出、怎么修到通过再交付。
			</p>
			<DocSection description="包里只有一份 SKILL.md。" index="01 / What" title="SKILL.md 是什么">
				<p className="text-[15px] leading-[1.85] text-[#92a59b]">
					它是一份给 AI 助手读的说明书，写清了 Codelint 的用法、内置风格与核心循环。任何能读取技能说明的 AI 助手都可以按这份说明工作。
				</p>
				<CodePanel className="mt-4" code={SKILL_SAMPLE} title="SKILL.md" />
			</DocSection>
			<DocSection description="装好之后，把包里的 SKILL.md 放到 AI 助手读取技能说明的位置。" index="02 / Setup" title="安装与放置">
				<CodePanel code={INSTALL_SAMPLE} title="安装与放置" />
				<p className="mt-4 text-sm leading-relaxed text-[#92a59b]">
					其他助手放到各自的技能说明目录即可。放完之后，AI 在本次会话代码写完、准备交付时会自动按这份说明跑一遍校验。
				</p>
			</DocSection>
			<DocSection description="不逐文件打扰，不凭记忆猜格式。" index="03 / Loop" title="核心循环">
				<div className="grid gap-4">
					{LOOP_STEPS.map((step, index) => (
						<div key={step.title} className="card p-5 sm:p-6">
							<div className="flex flex-wrap items-center gap-2.5">
								<span className="font-mono text-[11px] text-[#46ec9d]">0{index + 1}</span>
								<h2 className="text-base font-semibold text-[#eef6f1]">{step.title}</h2>
								<span className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#7d8f86]">{step.tag}</span>
							</div>
							<p className="mt-2.5 text-sm leading-[1.85] text-[#92a59b]">{step.body}</p>
						</div>
					))}
				</div>
			</DocSection>
			<DocSection description="问题按文件分组，每个问题一行。" index="04 / Output" title="解读输出">
				<CodePanel code={OUTPUT_SAMPLE} title="输出格式" />
				<p className="mt-4 text-sm leading-relaxed text-[#92a59b]">
					依次是 <span className="font-mono text-[#cfe0d6]">行:列</span>、级别（error / warning）、信息、规则名。规则名以 <span className="font-mono text-[#cfe0d6]">codelint/</span> 开头的是 Codelint 内置的五条规则，其余来自社区规则集。
				</p>
				<p className="mt-3 text-sm leading-relaxed text-[#92a59b]">
					自动修复可能已经改动了文件内容，所以手动修改前先重新跑一次拿最新的行列号。
				</p>
			</DocSection>
			<DocSection description="几个容易踩的点。" index="05 / Pitfalls" title="常见坑">
				<div className="grid gap-4 sm:grid-cols-2">
					{PITFALLS.map(item => (
						<div key={item.title} className="card p-5">
							<h2 className="text-sm font-semibold text-[#eef6f1]">{item.title}</h2>
							<p className="mt-2 text-sm leading-relaxed text-[#92a59b]">{item.body}</p>
						</div>
					))}
				</div>
				<p className="mt-6 text-sm leading-relaxed text-[#92a59b]">
					规则明细见
					<Link className="mx-1 text-[#46ec9d] underline decoration-[#46ec9d]/40 underline-offset-4 hover:decoration-[#46ec9d]" href="/docs/rules">
						规则明细
					</Link>
					，命令行用法见
					<Link className="mx-1 text-[#46ec9d] underline decoration-[#46ec9d]/40 underline-offset-4 hover:decoration-[#46ec9d]" href="/docs/cli">
						命令行参考
					</Link>
					。
				</p>
			</DocSection>
		</div>
	);
}

export default AiPage;