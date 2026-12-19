import type { ReactElement } from "react";

function Rules(): ReactElement {
	return (
		<section className="border-t border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/30" id="rules">
			<div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
				<h2 className="text-balance max-w-2xl text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl dark:text-zinc-50">内置的五条规则</h2>
				<p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">除了社区规则集，codelint 还带了自己的五条 Eslint 规则，统一挂在 codelint 插件下，全部可以自动修复。</p>
				<div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
					<div data-reveal>
						<p className="font-mono text-sm text-emerald-700 dark:text-emerald-400">codelint/sort-imports</p>
						<p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">import 分组排序：内置模块、第三方、自有模块各归其位，type 导入排在普通导入前面。</p>
					</div>
					<div data-reveal>
						<p className="font-mono text-sm text-emerald-700 dark:text-emerald-400">codelint/sort-exports</p>
						<p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">相邻的 export 块整体排序，类型导出排在普通导出之前。</p>
					</div>
					<div data-reveal>
						<p className="font-mono text-sm text-emerald-700 dark:text-emerald-400">codelint/aggregate-exports</p>
						<p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">多个导出统一收到文件末尾，类型导出与普通导出分成两条语句。</p>
					</div>
					<div data-reveal>
						<p className="font-mono text-sm text-emerald-700 dark:text-emerald-400">codelint/no-blank-lines-in-function</p>
						<p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">移除函数、箭头函数和方法体里的空行，模板字符串内的空行不动。</p>
					</div>
					<div data-reveal>
						<p className="font-mono text-sm text-emerald-700 dark:text-emerald-400">codelint/no-comments</p>
						<p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">移除行注释与块注释，保留 /// 三斜线指令。</p>
					</div>
				</div>
			</div>
		</section>
	);
}

export { Rules };