import type { ReactElement } from "react";

function Languages(): ReactElement {
	return (
		<section className="border-t border-zinc-200 dark:border-zinc-800">
			<div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:py-24">
				<h2 className="text-balance max-w-2xl text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl dark:text-zinc-50">现在支持什么</h2>
				<p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">TypeScript 这条链路已经打磨完成，能跑、能自动修、能进 CI。</p>
				<div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-12">
					<div data-reveal>
						<p className="font-mono text-xs text-zinc-500 dark:text-zinc-500">已支持</p>
						<dl className="mt-5 space-y-5">
							<div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
								<dt className="col-span-3 font-mono text-xs text-zinc-400 sm:col-span-4">代码</dt>
								<dd className="font-mono text-sm text-zinc-700 dark:text-zinc-300">TypeScript</dd>
								<dd className="font-mono text-sm text-zinc-700 dark:text-zinc-300">JavaScript</dd>
								<dd className="font-mono text-sm text-zinc-700 dark:text-zinc-300">JSX / TSX</dd>
								<dd className="font-mono text-sm text-zinc-700 dark:text-zinc-300">Vue</dd>
							</div>
							<div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
								<dt className="col-span-3 font-mono text-xs text-zinc-400 sm:col-span-4">样式</dt>
								<dd className="font-mono text-sm text-zinc-700 dark:text-zinc-300">CSS</dd>
								<dd className="font-mono text-sm text-zinc-700 dark:text-zinc-300">SCSS</dd>
								<dd className="font-mono text-sm text-zinc-700 dark:text-zinc-300">Less</dd>
								<dd className="font-mono text-sm text-zinc-700 dark:text-zinc-300">HTML</dd>
							</div>
							<div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
								<dt className="col-span-3 font-mono text-xs text-zinc-400 sm:col-span-4">内容与配置</dt>
								<dd className="font-mono text-sm text-zinc-700 dark:text-zinc-300">Markdown</dd>
								<dd className="font-mono text-sm text-zinc-700 dark:text-zinc-300">JSON</dd>
								<dd className="font-mono text-sm text-zinc-700 dark:text-zinc-300">JSONC</dd>
								<dd className="font-mono text-sm text-zinc-700 dark:text-zinc-300">YAML</dd>
							</div>
						</dl>
					</div>
					<div className="lg:border-l lg:border-zinc-200 lg:pl-12 lg:dark:border-zinc-800" data-reveal>
						<p className="font-mono text-xs text-zinc-500 dark:text-zinc-500">计划中</p>
						<div className="mt-4 flex flex-wrap gap-2">
							<span className="rounded border border-dashed border-zinc-300 px-2.5 py-1 font-mono text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-500">Python</span>
							<span className="rounded border border-dashed border-zinc-300 px-2.5 py-1 font-mono text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-500">Go</span>
							<span className="rounded border border-dashed border-zinc-300 px-2.5 py-1 font-mono text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-500">更多语言</span>
						</div>
						<p className="mt-6 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">Python 和 Go 会用同样的方式接进来：同一个包，同一个配置文件，同一套输出。接进来之后，你依然只需要执行一条命令。</p>
					</div>
				</div>
			</div>
		</section>
	);
}

export { Languages };