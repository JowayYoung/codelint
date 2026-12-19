import type { ReactElement } from "react";

import { GITHUB_URL } from "../../lib";
import { CodePanel } from "../widgets";

const SETTINGS_SAMPLE = `{
  <span class="text-zinc-700 dark:text-zinc-300">"codelint.enable"</span>: <span class="text-emerald-700 dark:text-emerald-400">true</span>,
  <span class="text-zinc-700 dark:text-zinc-300">"codelint.fixOnSave"</span>: <span class="text-emerald-700 dark:text-emerald-400">true</span>
}`;

const PANEL_CLASS = "overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950";

function Editor(): ReactElement {
	return (
		<section className="border-t border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/30">
			<div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
				<div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
					<div className="lg:col-span-5">
						<h2 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl dark:text-zinc-50">编辑器里也顺手</h2>
						<p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">codelint 自带 VS Code 扩展。打开文件就出诊断，保存时自动修复并格式化，命令面板里还有“修复当前文件”。</p>
						<a className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-emerald-600 dark:text-zinc-100 dark:decoration-zinc-700 dark:hover:decoration-emerald-400" href={GITHUB_URL}>
							GitHub 仓库
							<span aria-hidden="true" className="text-zinc-400">↗</span>
						</a>
					</div>
					<div className="min-w-0 lg:col-span-7" data-reveal>
						<CodePanel className={PANEL_CLASS} code={SETTINGS_SAMPLE} title="settings.json" />
						<p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">两个开关都可以关掉，只想要诊断不想自动改文件的时候，把 fixOnSave 设成 false 就行。</p>
					</div>
				</div>
			</div>
		</section>
	);
}

export { Editor };