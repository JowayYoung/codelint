import type { ReactElement } from "react";

import { CodePanel } from "../widgets";

const INSTALL_SAMPLE = `<span class="text-zinc-400">$</span> npm i -D @codelint/cli

<span class="text-zinc-500 dark:text-zinc-400">// 装完就都在你的 node_modules 里</span>
<span class="text-emerald-700 dark:text-emerald-400">eslint</span>        <span class="text-emerald-700 dark:text-emerald-400">stylelint</span>     <span class="text-emerald-700 dark:text-emerald-400">markdownlint</span>
<span class="text-emerald-700 dark:text-emerald-400">jsonlint</span>      <span class="text-emerald-700 dark:text-emerald-400">yamllint</span>      <span class="text-emerald-700 dark:text-emerald-400">prettier</span>`;

const CONFIG_SAMPLE = `<span class="text-zinc-500 dark:text-zinc-400">// codelint.config.ts</span>
<span class="text-violet-700 dark:text-violet-400">export default</span> {
  <span class="text-zinc-700 dark:text-zinc-300">eslint</span>: { <span class="text-zinc-700 dark:text-zinc-300">enable</span>: <span class="text-emerald-700 dark:text-emerald-400">true</span>, <span class="text-zinc-700 dark:text-zinc-300">ignores</span>: [] },
  <span class="text-zinc-700 dark:text-zinc-300">stylelint</span>: { <span class="text-zinc-700 dark:text-zinc-300">enable</span>: <span class="text-emerald-700 dark:text-emerald-400">true</span>, <span class="text-zinc-700 dark:text-zinc-300">ignores</span>: [] }
};`;

const OUTPUT_SAMPLE = `<span class="text-red-600 dark:text-red-400">✖ Eslint 发现 2 个问题</span>
<span class="text-emerald-700 dark:text-emerald-400">✔ Stylelint 通过</span>
<span class="text-emerald-700 dark:text-emerald-400">✔ 已自动修复 5 个文件</span>
<span class="text-red-600 dark:text-red-400">✖ 发现 2 个问题（2 个错误，0 个警告）</span>`;

const CARD_PANEL_CLASS = "mt-6 overflow-hidden rounded border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/60";

function Features(): ReactElement {
	return (
		<section className="border-t border-zinc-200 dark:border-zinc-800" id="features">
			<div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
				<h2 className="text-balance max-w-2xl text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl dark:text-zinc-50">不用自己装六个工具</h2>
				<p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">分开装意味着六个配置文件、六套版本、六个升级节奏，还要在 CI 上适配六种输出。codelint 把它们合成一个依赖和一个配置文件。</p>
				<div className="mt-12 grid gap-4 lg:grid-cols-12">
					<div className="min-w-0 rounded-lg border border-zinc-200 p-6 sm:p-8 lg:col-span-7" data-reveal>
						<h3 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">只装一个包</h3>
						<p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">六个工具和它们的插件预设全部是 codelint 的依赖，不用单独安装，也不用自己处理版本冲突。</p>
						<CodePanel className={CARD_PANEL_CLASS} code={INSTALL_SAMPLE} />
					</div>
					<div className="min-w-0 rounded-lg border border-zinc-200 p-6 sm:p-8 lg:col-span-5" data-reveal>
						<h3 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">一个配置文件</h3>
						<p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">每个工具只有 enable 与 ignores 两个参数。段落不存在就不运行，写 enable: false 才关闭。</p>
						<CodePanel className={CARD_PANEL_CLASS} code={CONFIG_SAMPLE} />
					</div>
					<div className="min-w-0 rounded-lg border border-zinc-200 p-6 sm:p-8 lg:col-span-5" data-reveal>
						<h3 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">规则写死在包里</h3>
						<p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">Eslint、Stylelint、Prettier 的规则和格式化配置都内置在包里，你改不了，它也不会去读你机器上的 .eslintrc 和 .prettierrc。团队之间不会因为配置漂移对不齐。</p>
						<div className="mt-5 space-y-1 font-mono text-xs text-emerald-700 dark:text-emerald-400">
							<p>codelint/sort-imports</p>
							<p>codelint/sort-exports</p>
							<p>codelint/aggregate-exports</p>
						</div>
					</div>
					<div className="min-w-0 rounded-lg border border-zinc-200 p-6 sm:p-8 lg:col-span-7" data-reveal>
						<h3 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">统一输出，退出码能接 CI</h3>
						<p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">五个工具的输出风格一致，发现问题退出码为 1，通过为 0。接到流水线或 pre-commit 上不用再适配。</p>
						<CodePanel className={CARD_PANEL_CLASS} code={OUTPUT_SAMPLE} />
					</div>
				</div>
			</div>
		</section>
	);
}

export { Features };