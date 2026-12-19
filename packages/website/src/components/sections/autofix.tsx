import type { ReactElement } from "react";

import { CodePanel } from "../widgets";

const BEFORE_SAMPLE = `<span class="text-zinc-600 dark:text-zinc-400">import</span> { readFileSync } <span class="text-zinc-600 dark:text-zinc-400">from</span> <span class="text-emerald-700 dark:text-emerald-400">"node:fs"</span>;
<span class="text-zinc-600 dark:text-zinc-400">import</span> { format } <span class="text-zinc-600 dark:text-zinc-400">from</span> <span class="text-emerald-700 dark:text-emerald-400">"./format"</span>;
<span class="text-zinc-600 dark:text-zinc-400">import</span> { helper } <span class="text-zinc-600 dark:text-zinc-400">from</span> <span class="text-emerald-700 dark:text-emerald-400">"./helper"</span>;

<span class="text-zinc-600 dark:text-zinc-400">export function</span> load(path: <span class="text-zinc-600 dark:text-zinc-400">string</span>) {
    <span class="text-zinc-600 dark:text-zinc-400">const</span> raw: <span class="text-zinc-600 dark:text-zinc-400">any</span> = readFileSync(path, <span class="text-emerald-700 dark:text-emerald-400">"utf8"</span>);

    <span class="bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400">// 旧写法</span>
    <span class="text-zinc-600 dark:text-zinc-400">const</span> data = JSON.parse(raw);
    <span class="text-zinc-600 dark:text-zinc-400">return</span> format(data, helper);
}`;

const AFTER_SAMPLE = `<span class="text-zinc-600 dark:text-zinc-400">import</span> { readFileSync } <span class="text-zinc-600 dark:text-zinc-400">from</span> <span class="text-emerald-700 dark:text-emerald-400">"node:fs"</span>;

<span class="text-zinc-600 dark:text-zinc-400">import</span> { format } <span class="text-zinc-600 dark:text-zinc-400">from</span> <span class="text-emerald-700 dark:text-emerald-400">"./format"</span>;
<span class="text-zinc-600 dark:text-zinc-400">import</span> { helper } <span class="text-zinc-600 dark:text-zinc-400">from</span> <span class="text-emerald-700 dark:text-emerald-400">"./helper"</span>;

<span class="text-zinc-600 dark:text-zinc-400">export function</span> load(path: <span class="text-zinc-600 dark:text-zinc-400">string</span>) {
<span class="bg-emerald-50 dark:bg-emerald-500/10">\t<span class="text-zinc-600 dark:text-zinc-400">const</span> raw: <span class="text-zinc-600 dark:text-zinc-400">any</span> = readFileSync(path, <span class="text-emerald-700 dark:text-emerald-400">"utf8"</span>);</span>
<span class="bg-emerald-50 dark:bg-emerald-500/10">\t<span class="text-zinc-600 dark:text-zinc-400">const</span> data = JSON.parse(raw);</span>
<span class="bg-emerald-50 dark:bg-emerald-500/10">\t<span class="text-zinc-600 dark:text-zinc-400">return</span> format(data, helper);</span>
}`;

const SAMPLE_PANEL_CLASS = "overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950";

function Autofix(): ReactElement {
	return (
		<section className="border-t border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/30">
			<div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
				<h2 className="text-balance max-w-2xl text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl dark:text-zinc-50">顺手把风格改回来</h2>
				<p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">下面是真实跑出来的一次改动。import 分组、注释清理、缩进和引号，校验的时候已经写回文件了。</p>
				<div className="mt-12 grid gap-4 lg:grid-cols-2">
					<div className="min-w-0" data-reveal>
						<div className="mb-3 flex items-center gap-2">
							<span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">格式化前</span>
						</div>
						<CodePanel className={SAMPLE_PANEL_CLASS} code={BEFORE_SAMPLE} />
					</div>
					<div className="min-w-0" data-reveal>
						<div className="mb-3 flex items-center gap-2">
							<span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">格式化后</span>
						</div>
						<CodePanel className={SAMPLE_PANEL_CLASS} code={AFTER_SAMPLE} />
					</div>
				</div>
				<p className="mt-6 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">JSON 与 YAML 同理：键名按字母升序，缩进统一，文件末尾不留多余空行。</p>
			</div>
		</section>
	);
}

export { Autofix };