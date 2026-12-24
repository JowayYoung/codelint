import type { Metadata } from "next";
import type { ReactElement } from "react";
import Link from "next/link";

import { DocSection, DocTable } from "../../../components/docs";
import { CodePanel } from "../../../components/widget";
import { CLI_COMMANDS, CLI_INSTALL_COMMAND, CLI_OPTIONS, CODE, CONFIG_SEMANTICS, LINTER_SUBCOMMANDS, SITE_URL } from "../../../lib";

const TITLE = "命令行参考 · Codelint";
const DESCRIPTION = "Codelint 命令行的完整用法：安装方式、命令与选项、配置文件语义、退出码，以及怎么接进 CI 与 pre-commit。";

export const metadata: Metadata = {
	alternates: {
		canonical: `${SITE_URL}/docs/cli`
	},
	description: DESCRIPTION,
	openGraph: {
		description: DESCRIPTION,
		title: TITLE,
		url: `${SITE_URL}/docs/cli`
	},
	title: TITLE
};

const INSTALL_SAMPLE = `<span class="${CODE.ok}">$</span> ${CLI_INSTALL_COMMAND}`;

const PNPM_SAMPLE = `allowBuilds:
  <span class="${CODE.string}">"@yangzw/codelint-api"</span>: <span class="${CODE.ok}">true</span>`;

const CONFIG_SAMPLE = `<span class="${CODE.keyword}">import type</span> { CodelintConfig } <span class="${CODE.keyword}">from</span> <span class="${CODE.string}">"@yangzw/codelint-api"</span>;

<span class="${CODE.keyword}">export default</span> {
	eslint: { enable: <span class="${CODE.ok}">true</span>, ignores: [] },
	htmllint: { enable: <span class="${CODE.ok}">true</span>, ignores: [] },
	jsonlint: { enable: <span class="${CODE.ok}">true</span>, ignores: [] },
	markdownlint: { enable: <span class="${CODE.ok}">true</span>, ignores: [] },
	prettier: { enable: <span class="${CODE.ok}">true</span>, ignores: [] },
	stylelint: { enable: <span class="${CODE.ok}">true</span>, ignores: [] },
	yamllint: { enable: <span class="${CODE.ok}">true</span>, ignores: [] }
} <span class="${CODE.keyword}">satisfies</span> CodelintConfig;`;

const CI_SAMPLE = `name: Lint

on: [push, pull_request]

jobs:
  lint:
    runs-on: <span class="${CODE.string}">ubuntu-latest</span>
    steps:
      - uses: <span class="${CODE.string}">actions/checkout@v4</span>
      - uses: <span class="${CODE.string}">actions/setup-node@v4</span>
        with:
          node-version: <span class="${CODE.ok}">26</span>
      - run: <span class="${CODE.string}">npm ci</span>
      - run: <span class="${CODE.string}">npx codelint</span>`;

const SCRIPT_SAMPLE = `{
  <span class="${CODE.string}">"scripts"</span>: {
    <span class="${CODE.string}">"lint"</span>: <span class="${CODE.string}">"codelint"</span>,
    <span class="${CODE.string}">"lint:fix"</span>: <span class="${CODE.string}">"codelint"</span>
  }
}`;

const PRECOMMIT_SAMPLE = `<span class="${CODE.comment}">#!/bin/sh</span>
<span class="${CODE.ok}">$</span> npx codelint`;

function CliPage(): ReactElement {
	return (
		<div>
			<p className="eyebrow">CLI Reference</p>
			<h1 className="display mt-5 text-[2.1rem] text-[#eef6f1] sm:text-[2.6rem]">命令行参考</h1>
			<p className="mt-5 max-w-2xl text-[15px] leading-[1.85] text-[#92a59b]">
				一个命令跑完七个校验器。命令、选项、退出码都是固定的，所以接进 CI 时不用为不同工具各写一套解析。
			</p>
			<DocSection description="需要 Node >= 26.0.0，CLI、API 与各插件声明了同样的 engines，版本不满足时包管理器会直接拦下安装。" index="01 / Install" title="安装">
				<CodePanel code={INSTALL_SAMPLE} title="安装 CLI" />
				<p className="mt-4 text-sm leading-relaxed text-[#92a59b]">
					只需要程序化调用时装 <span className="font-mono text-[#cfe0d6]">@yangzw/codelint-api</span> 即可，它同样会把默认配置文件部署到项目根目录。
				</p>
				<div className="mt-6 rounded-xl border border-[#ffd08a]/20 bg-[#ffd08a]/[0.06] p-4">
					<p className="text-sm leading-relaxed text-[#e8d5b0]">
						用 pnpm 10 及以上时，pnpm 默认拦截依赖的安装脚本，需要在 <span className="font-mono">pnpm-workspace.yaml</span> 里放行 <span className="font-mono">@yangzw/codelint-api</span>，配置文件才会自动生成；不放行也不影响使用，手动执行一次 <span className="font-mono">npx codelint init</span> 即可。
					</p>
					<CodePanel className="mt-3" code={PNPM_SAMPLE} title="pnpm-workspace.yaml" />
				</div>
			</DocSection>
			<DocSection description="不传路径时校验整个项目；传路径时只校验这些文件与目录。" index="02 / Commands" title="命令">
				<DocTable
					caption="Codelint 命令行的全部命令"
					head={["命令", "做什么"]}
					rows={CLI_COMMANDS.map(item => [item.name, item.desc])}
				/>
				<div className="mt-6">
					<p className="mono-label">只跑某一个校验器</p>
					<div className="mt-3 flex flex-wrap gap-1.5">
						{LINTER_SUBCOMMANDS.map(item => (
							<span key={item} className="rounded-md border border-white/[0.08] bg-white/[0.02] px-2 py-1 font-mono text-[11px] text-[#cfe0d6]">
								{item}
							</span>
						))}
					</div>
				</div>
			</DocSection>
			<DocSection description="全局选项对所有子命令生效。" index="03 / Options" title="选项">
				<DocTable
					caption="Codelint 命令行的全局选项"
					head={["选项", "作用"]}
					rows={CLI_OPTIONS.map(item => [item.name, item.desc])}
				/>
			</DocSection>
			<DocSection description="每个校验器只有 enable 与 ignores 两个参数，规则本身不开放逐条开关。" index="04 / Config" title="配置文件">
				<CodePanel code={CONFIG_SAMPLE} title="codelint.config.ts" />
				<div className="mt-8 grid gap-4">
					{CONFIG_SEMANTICS.map(item => (
						<div key={item.title} className="card p-5 sm:p-6">
							<h3 className="text-base font-semibold text-[#eef6f1]">{item.title}</h3>
							<p className="mt-2 text-sm leading-relaxed text-[#92a59b]">{item.body}</p>
						</div>
					))}
				</div>
			</DocSection>
			<DocSection description="退出码固定为 0 或 1，输出风格也统一，所以任何流水线都能直接接。" index="05 / CI" title="接进 CI">
				<CodePanel code={CI_SAMPLE} title=".github/workflows/lint.yml" />
				<CodePanel className="mt-4" code={SCRIPT_SAMPLE} title="package.json" />
				<CodePanel className="mt-4" code={PRECOMMIT_SAMPLE} title=".husky/pre-commit" />
				<p className="mt-4 text-sm leading-relaxed text-[#92a59b]">
					想在提交前先过一遍，可以把 <span className="font-mono text-[#cfe0d6]">codelint</span> 挂到 husky 的 pre-commit 钩子上；命令失败会中断提交。
				</p>
				<p className="mt-4 text-sm leading-relaxed text-[#92a59b]">
					还需要 Node API、Vite、webpack 与 VS Code 的用法，见
					<Link className="mx-1 text-[#46ec9d] underline decoration-[#46ec9d]/40 underline-offset-4 hover:decoration-[#46ec9d]" href="/docs/plugins">
						插件与编辑器
					</Link>
					。
				</p>
			</DocSection>
		</div>
	);
}

export default CliPage;