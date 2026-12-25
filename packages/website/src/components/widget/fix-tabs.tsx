"use client";

import type { KeyboardEvent, ReactElement } from "react";
import { cn } from "cn";
import { CircleAlert, CircleCheck, WandSparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { CODE } from "@/libs";
import { usePrefersReducedMotion } from "./use-reduced-motion";

interface FixSample {
	after: string
	before: string
	id: string
	label: string
	note: string
}

const TS_BEFORE = `<span class="${CODE.keyword}">import</span> { helper } <span class="${CODE.keyword}">from</span> <span class="${CODE.string}">'./helper'</span>;
<span class="${CODE.keyword}">import</span> { format } <span class="${CODE.keyword}">from</span> <span class="${CODE.string}">"./format"</span>;
<span class="${CODE.keyword}">import</span> { readFileSync } <span class="${CODE.keyword}">from</span> <span class="${CODE.string}">'node:fs'</span>;

<span class="${CODE.keyword}">export function</span> load(path: <span class="${CODE.keyword}">string</span>) {
    <span class="${CODE.comment}">// 旧写法</span>
    <span class="${CODE.keyword}">const</span> raw: <span class="${CODE.keyword}">any</span> = readFileSync(path, <span class="${CODE.string}">'utf8'</span>);

    <span class="${CODE.keyword}">const</span> data = JSON.parse(raw);
    <span class="${CODE.keyword}">return</span> format(data, helper);
}`;

const TS_AFTER = `<span class="${CODE.keyword}">import</span> { readFileSync } <span class="${CODE.keyword}">from</span> <span class="${CODE.string}">"node:fs"</span>;

<span class="${CODE.keyword}">import</span> { format } <span class="${CODE.keyword}">from</span> <span class="${CODE.string}">"./format"</span>;
<span class="${CODE.keyword}">import</span> { helper } <span class="${CODE.keyword}">from</span> <span class="${CODE.string}">"./helper"</span>;

<span class="${CODE.keyword}">export function</span> load(path: <span class="${CODE.keyword}">string</span>) {
	<span class="${CODE.keyword}">const</span> raw: <span class="${CODE.keyword}">any</span> = readFileSync(path, <span class="${CODE.string}">"utf8"</span>);
	<span class="${CODE.keyword}">const</span> data = JSON.parse(raw);
	<span class="${CODE.keyword}">return</span> format(data, helper);
}`;

const JSON_BEFORE = `{
    <span class="${CODE.string}">"theme"</span>: <span class="${CODE.string}">"dark"</span>,
    <span class="${CODE.string}">"autoFix"</span>: <span class="${CODE.keyword}">true</span>,
    <span class="${CODE.string}">"language"</span>: <span class="${CODE.string}">"zh-CN"</span>
}`;

const JSON_AFTER = `{
	<span class="${CODE.string}">"autoFix"</span>: <span class="${CODE.keyword}">true</span>,
	<span class="${CODE.string}">"language"</span>: <span class="${CODE.string}">"zh-CN"</span>,
	<span class="${CODE.string}">"theme"</span>: <span class="${CODE.string}">"dark"</span>
}`;

const YAML_BEFORE = `name: agent
owner:
    team: platform
    lead: joway
enabled: true`;

const YAML_AFTER = `enabled: true
name: agent
owner:
  lead: joway
  team: platform`;

const HTML_BEFORE = `&lt;div class="card"&gt;&lt;h2&gt;codelint&lt;/h2&gt;
        &lt;p&gt;格式化前&lt;/p&gt;
      &lt;ul&gt;&lt;li&gt;缩进乱&lt;/li&gt;
          &lt;li&gt;空行多&lt;/li&gt;&lt;/ul&gt;&lt;/div&gt;`;

const HTML_AFTER = `&lt;div class="card"&gt;
	&lt;h2&gt;codelint&lt;/h2&gt;
	&lt;p&gt;格式化前&lt;/p&gt;
	&lt;ul&gt;
		&lt;li&gt;缩进乱&lt;/li&gt;
		&lt;li&gt;空行多&lt;/li&gt;
	&lt;/ul&gt;
&lt;/div&gt;`;

const FIX_SAMPLES: FixSample[] = [
	{
		after: TS_AFTER,
		before: TS_BEFORE,
		id: "ts",
		label: "TypeScript",
		note: "import 分组排序、tab 缩进、双引号、去掉注释与函数体空行。剩下的 any 与缺失的返回类型不可自动修复，留在报告里交给人。"
	},
	{
		after: JSON_AFTER,
		before: JSON_BEFORE,
		id: "json",
		label: "JSON",
		note: "键名按字母升序、tab 缩进、对象与数组展开、去掉文件末尾空行。package.json 保持原有字段顺序，含注释的 JSON 只格式化不重排。"
	},
	{
		after: YAML_AFTER,
		before: YAML_BEFORE,
		id: "yaml",
		label: "YAML",
		note: "字段按字母升序、两个空格缩进、引号风格规范化；序列顺序、注释、锚点与别名完整保留。"
	},
	{
		after: HTML_AFTER,
		before: HTML_BEFORE,
		id: "html",
		label: "HTML",
		note: "按标签层级用 tab 缩进、清理块级标签间的空行、内联元素保持同一行；保留 pre 与 textarea 内部空白。"
	}
];

const PANEL_PRE_CLASS = "overflow-x-auto px-4 py-4 font-mono text-xs leading-[1.8] text-[#d7e5dd] sm:text-[13px]";
const PANEL_HEAD_CLASS = "flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5 font-mono text-[11px]";

function resolveNextId(key: string, index: number): string | null {
	if (key === "ArrowRight") {
		return FIX_SAMPLES[(index + 1) % FIX_SAMPLES.length].id;
	}
	if (key === "ArrowLeft") {
		return FIX_SAMPLES[(index - 1 + FIX_SAMPLES.length) % FIX_SAMPLES.length].id;
	}
	if (key === "Home") {
		return FIX_SAMPLES[0].id;
	}
	if (key === "End") {
		return FIX_SAMPLES.at(-1)?.id ?? null;
	}
	return null;
}

export function FixTabs(): ReactElement {
	const [active, setActive] = useState("ts");
	const reduced = usePrefersReducedMotion();
	const sample = FIX_SAMPLES.find(item => item.id === active) ?? FIX_SAMPLES[0];
	const pillTransition = reduced ? { duration: 0 } : { bounce: 0.2, duration: 0.45, type: "spring" as const };
	function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>): void {
		const index = FIX_SAMPLES.findIndex(item => item.id === active);
		const next = resolveNextId(event.key, index);
		if (next === null) {
			return;
		}
		event.preventDefault();
		setActive(next);
		document.getElementById(`fix-tab-${next}`)?.focus();
	}
	return (
		<div>
			<div aria-label="选择文件类型" className="flex flex-wrap gap-2" role="tablist">
				{FIX_SAMPLES.map(item => {
					const selected = active === item.id;
					return (
						<button
							key={item.id}
							aria-controls={`fix-panel-${item.id}`}
							aria-selected={selected}
							className={cn(
								"relative cursor-pointer rounded-full border px-4 py-2 font-mono text-xs transition-colors",
								selected ? "border-transparent text-[#a8ffd5]" : "border-white/10 text-[#92a59b] hover:border-white/20 hover:text-white"
							)}
							id={`fix-tab-${item.id}`}
							role="tab"
							tabIndex={selected ? 0 : -1}
							type="button"
							onClick={() => setActive(item.id)}
							onKeyDown={handleKeyDown}
						>
							{selected && <motion.span className="absolute inset-0 rounded-full border border-[#46ec9d]/50 bg-[#46ec9d]/10" layoutId="fix-tab-pill" transition={pillTransition} />}
							<span className="relative">{item.label}</span>
						</button>
					);
				})}
			</div>
			<AnimatePresence initial={false} mode="wait">
				<motion.div
					key={sample.id}
					animate={{ opacity: 1, y: 0 }}
					aria-labelledby={`fix-tab-${sample.id}`}
					className="mt-5 grid gap-4 lg:grid-cols-2"
					exit={reduced ? undefined : { opacity: 0, transition: { duration: 0.15 }, y: -8 }}
					id={`fix-panel-${sample.id}`}
					initial={reduced ? false : { opacity: 0, y: 10 }}
					role="tabpanel"
					transition={{ duration: reduced ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
				>
					<div className="overflow-hidden rounded-xl border border-[#ff8080]/15 bg-[#120b0c]/70">
						<div className={cn(PANEL_HEAD_CLASS, "text-[#ff9d9d]")}>
							<CircleAlert aria-hidden="true" className="size-3.5" />
							<span>修复前</span>
							<span className="ml-auto text-[#7d8f86]">raw</span>
						</div>
						<pre className={PANEL_PRE_CLASS}>
							<code dangerouslySetInnerHTML={{ __html: sample.before }}></code>
						</pre>
					</div>
					<div className="overflow-hidden rounded-xl border border-[#46ec9d]/20 bg-[#07120e]/80">
						<div className={cn(PANEL_HEAD_CLASS, "text-[#46ec9d]")}>
							<CircleCheck aria-hidden="true" className="size-3.5" />
							<span>修复后</span>
							<span className="ml-auto text-[#7d8f86]">written back</span>
						</div>
						<pre className={PANEL_PRE_CLASS}>
							<code dangerouslySetInnerHTML={{ __html: sample.after }}></code>
						</pre>
					</div>
				</motion.div>
			</AnimatePresence>
			<div className="mt-4 flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
				<span className="mt-0.5 flex shrink-0 items-center gap-1 rounded border border-[#46ec9d]/25 px-1.5 py-0.5 font-mono text-[10px] text-[#46ec9d]">
					<WandSparkles aria-hidden="true" className="size-3" />
					AUTO FIX
				</span>
				<p className="text-sm leading-relaxed text-[#92a59b]">{sample.note}</p>
			</div>
		</div>
	);
}