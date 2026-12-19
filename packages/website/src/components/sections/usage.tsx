import type { ReactElement } from "react";

import { CodePanel } from "../widgets";
import { LINT_OUTPUT } from "./samples";

const INSTALL_SAMPLE = "npm i -D @codelint/cli";
const INIT_SAMPLE = "npm exec codelint init";

const SCRIPT_SAMPLE = `<span class="text-zinc-500 dark:text-zinc-500">// package.json</span>
{
  <span class="text-zinc-700 dark:text-zinc-300">"scripts"</span>: {
    <span class="text-zinc-700 dark:text-zinc-300">"lint"</span>: <span class="text-emerald-700 dark:text-emerald-400">"codelint"</span>
  }
}`;

const STEP_PANEL_CLASS = "mt-3 overflow-hidden rounded border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900";
const OUTPUT_PANEL_CLASS = "mt-3 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/60";

function Usage(): ReactElement {
	return (
		<section className="border-t border-zinc-200 dark:border-zinc-800" id="usage">
			<div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
				<h2 className="text-balance max-w-2xl text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl dark:text-zinc-50">上手只有三步</h2>
				<p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">装一个依赖，生成一个配置文件，然后把命令接进项目脚本。</p>
				<div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
					<div className="min-w-0 lg:col-span-5">
						<div data-reveal>
							<h3 className="font-mono text-sm font-medium text-zinc-900 dark:text-zinc-100">安装依赖</h3>
							<CodePanel className={STEP_PANEL_CLASS} code={INSTALL_SAMPLE} />
						</div>
						<div className="mt-8 border-t border-zinc-200 pt-8 dark:border-zinc-800" data-reveal>
							<h3 className="font-mono text-sm font-medium text-zinc-900 dark:text-zinc-100">生成配置</h3>
							<CodePanel className={STEP_PANEL_CLASS} code={INIT_SAMPLE} />
							<p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">会在当前目录写下 codelint.config.ts，按需增删段落即可。</p>
						</div>
						<div className="mt-8 border-t border-zinc-200 pt-8 dark:border-zinc-800" data-reveal>
							<h3 className="font-mono text-sm font-medium text-zinc-900 dark:text-zinc-100">接进项目脚本</h3>
							<CodePanel className={STEP_PANEL_CLASS} code={SCRIPT_SAMPLE} />
						</div>
					</div>
					<div className="min-w-0 lg:col-span-7" data-reveal>
						<h3 className="font-mono text-sm font-medium text-zinc-900 dark:text-zinc-100">执行校验</h3>
						<CodePanel className={OUTPUT_PANEL_CLASS} code={LINT_OUTPUT} title="$ npm run lint" />
						<p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">只想跑其中一个校验器时，直接用子命令：codelint eslint、codelint stylelint、codelint markdownlint、codelint jsonlint、codelint yamllint。也可以指定目录或文件，比如 codelint src。</p>
					</div>
				</div>
			</div>
		</section>
	);
}

export { Usage };