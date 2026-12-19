import type { ReactElement } from "react";

import { GITHUB_URL, MAIL_ADDRESS, NPM_URL } from "../../lib";

function Footer(): ReactElement {
	return (
		<footer className="border-t border-zinc-200 dark:border-zinc-800">
			<div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
				<div className="flex items-center gap-2.5">
					<picture>
						<source media="(prefers-color-scheme: dark)" srcSet="/logo-dark.svg" />
						<img alt="" className="h-6 w-6" height={24} src="/logo.svg" width={24} />
					</picture>
					<span className="font-mono text-sm font-semibold tracking-tight">codelint</span>
				</div>
				<div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400">
					<a className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100" href={GITHUB_URL}>GitHub 仓库</a>
					<a className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100" href={NPM_URL}>npm</a>
					<a className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100" href={`mailto:${MAIL_ADDRESS}`}>{MAIL_ADDRESS}</a>
				</div>
				<p className="text-sm text-zinc-500 dark:text-zinc-500">MIT License, 作者 JowayYoung</p>
			</div>
		</footer>
	);
}

export { Footer };