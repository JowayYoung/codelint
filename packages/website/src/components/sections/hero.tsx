import type { ReactElement } from "react";

import { GITHUB_URL, INSTALL_COMMAND } from "../../lib";
import { CodePanel, CopyButton } from "../widgets";
import { LINT_OUTPUT } from "./samples";

function Hero(): ReactElement {
	return (
		<section className="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:px-6 lg:pb-24 lg:pt-20">
			<div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
				<div className="lg:col-span-6">
					<p className="font-mono text-xs tracking-wide text-zinc-500 dark:text-zinc-500">codelint</p>
					<h1 className="text-balance mt-4 text-3xl font-semibold leading-[1.15] tracking-tight text-zinc-900 md:text-[2.75rem] lg:text-5xl dark:text-zinc-50">一个包，一条命令，管好仓库的代码风格</h1>
					<p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">codelint 把 Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint 和 Prettier 装进同一个依赖。你只写一个配置文件，剩下的交给它。</p>
					<div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
						<CopyButton command={INSTALL_COMMAND} />
						<a className="inline-flex items-center gap-2 text-sm font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-emerald-600 dark:text-zinc-100 dark:decoration-zinc-700 dark:hover:decoration-emerald-400" href={GITHUB_URL}>
							GitHub 仓库
							<span aria-hidden="true" className="text-zinc-400">↗</span>
						</a>
					</div>
				</div>
				<div className="min-w-0 lg:col-span-6" data-reveal>
					<CodePanel
						code={LINT_OUTPUT}
						title={
							<>
								<span>codelint</span>
								<span className="text-zinc-400 dark:text-zinc-600">~/projects/app</span>
							</>
						}
					/>
				</div>
			</div>
		</section>
	);
}

export { Hero };