import type { ReactElement } from "react";

import { GITHUB_URL } from "../../lib";

function Header(): ReactElement {
	return (
		<header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/85 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/85">
			<nav className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-6">
				<a className="flex shrink-0 items-center gap-2.5" href="#">
					<picture>
						<source media="(prefers-color-scheme: dark)" srcSet="/logo-dark.svg" />
						<img alt="" className="h-6 w-6" height={24} src="/logo.svg" width={24} />
					</picture>
					<span className="font-mono text-sm font-semibold tracking-tight">codelint</span>
				</a>
				<div className="ml-auto hidden items-center gap-7 text-sm text-zinc-600 md:flex dark:text-zinc-400">
					<a className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100" href="#features">特性</a>
					<a className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100" href="#usage">用法</a>
					<a className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100" href="#rules">内置规则</a>
					<a className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100" href="#faq">常见问题</a>
				</div>
				<a className="ml-auto flex items-center gap-2 rounded-lg border border-zinc-200 px-3.5 py-1.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 active:translate-y-px md:ml-0 dark:border-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-900" href={GITHUB_URL}>
					GitHub 仓库
				</a>
			</nav>
		</header>
	);
}

export { Header };