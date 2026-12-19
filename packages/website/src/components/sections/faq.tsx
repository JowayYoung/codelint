import type { ReactElement } from "react";

function Faq(): ReactElement {
	return (
		<section className="border-t border-zinc-200 dark:border-zinc-800" id="faq">
			<div className="mx-auto max-w-3xl px-5 py-20 sm:px-6 lg:py-24">
				<h2 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl dark:text-zinc-50">常见问题</h2>
				<div className="mt-10 divide-y divide-zinc-200 dark:divide-zinc-800">
					<details className="group py-5">
						<summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-base font-medium text-zinc-900 dark:text-zinc-100">
							还需要自己装 Eslint 吗？
							<span aria-hidden="true" className="mt-0.5 shrink-0 text-zinc-400 transition-transform group-open:rotate-45">＋</span>
						</summary>
						<p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">不用。Eslint、Stylelint、Markdownlint、Prettier 以及它们的插件预设都是 codelint 的依赖，装 codelint 就够了。</p>
					</details>
					<details className="group py-5">
						<summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-base font-medium text-zinc-900 dark:text-zinc-100">
							它会读我项目里的 .eslintrc 或 .prettierrc 吗？
							<span aria-hidden="true" className="mt-0.5 shrink-0 text-zinc-400 transition-transform group-open:rotate-45">＋</span>
						</summary>
						<p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">不会。规则和格式化配置都内置在包里，你改不了，它也不会去读用户目录下的任何 Eslint、Stylelint、Prettier 配置。团队之间不会因为配置漂移对不齐。</p>
					</details>
					<details className="group py-5">
						<summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-base font-medium text-zinc-900 dark:text-zinc-100">
							它会直接改我的文件吗？
							<span aria-hidden="true" className="mt-0.5 shrink-0 text-zinc-400 transition-transform group-open:rotate-45">＋</span>
						</summary>
						<p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">会。JSON 与 YAML 在校验时会自动修复并回写，Eslint 与 Stylelint 也会修复能自动修的问题。改不动的部分会列出行号和规则名，交给人判断。</p>
					</details>
					<details className="group py-5">
						<summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-base font-medium text-zinc-900 dark:text-zinc-100">
							能接进 CI 或 pre-commit 吗？
							<span aria-hidden="true" className="mt-0.5 shrink-0 text-zinc-400 transition-transform group-open:rotate-45">＋</span>
						</summary>
						<p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">可以。发现问题退出码为 1，通过为 0，输出风格统一，不需要为不同工具各写一套处理。</p>
					</details>
					<details className="group py-5">
						<summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-base font-medium text-zinc-900 dark:text-zinc-100">
							多个包的项目怎么跑？
							<span aria-hidden="true" className="mt-0.5 shrink-0 text-zinc-400 transition-transform group-open:rotate-45">＋</span>
						</summary>
						<p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">配置文件查找会从当前目录逐级向上，也可以用 -c 指定配置文件路径、用 -r 指定项目根目录。多包仓库里按包分别运行即可。</p>
					</details>
				</div>
			</div>
		</section>
	);
}

export { Faq };