import type { ReactElement } from "react";

import { GITHUB_URL, INSTALL_COMMAND } from "../../lib";
import { CopyButton } from "../widgets";

function Cta(): ReactElement {
	return (
		<section className="border-t border-zinc-200 dark:border-zinc-800">
			<div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
				<div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
					<h2 className="max-w-xl text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl dark:text-zinc-50">交给一条命令</h2>
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
						<CopyButton command={INSTALL_COMMAND} />
						<a className="inline-flex items-center justify-center rounded-lg bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-700 active:translate-y-px dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white" href={GITHUB_URL}>
							GitHub 仓库
						</a>
					</div>
				</div>
			</div>
		</section>
	);
}

export { Cta };