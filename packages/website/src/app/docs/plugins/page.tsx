import type { Metadata } from "next";
import type { ReactElement } from "react";

import { DocCode, DocSection, DocTable } from "../../../components/docs";
import { API_INSTALL_COMMAND, SITE_URL } from "../../../lib";

const TITLE = "插件与编辑器 · Codelint";
const DESCRIPTION = "Codelint 的六种接入形态：Node API、Vite 插件、webpack 插件与 VS Code 扩展的完整用法、配置项与行为。";

export const metadata: Metadata = {
	alternates: {
		canonical: `${SITE_URL}/docs/plugins`
	},
	description: DESCRIPTION,
	openGraph: {
		description: DESCRIPTION,
		title: TITLE,
		url: `${SITE_URL}/docs/plugins`
	},
	title: TITLE
};

const API_SAMPLE = `import { runCodelint, runCodelintText } from "@yangzw/codelint-api";

// 校验整个项目，会就地修复并写回磁盘
const result = await runCodelint({
	cwd: process.cwd(),
	files: ["src"]
});
// → { errorCount, warningCount, fixedCount, problems }

// 校验一段文本，拿回修复后的内容，不碰磁盘
const text = await runCodelintText({
	cwd: process.cwd(),
	filePath: "src/main.ts",
	text: source
});
// → { content, fixed, needsFix, problems }`;

const VITE_SAMPLE = `import { defineConfig } from "vite";
import { codelint } from "@yangzw/codelint-vite";

export default defineConfig({
	plugins: [
		codelint({
			cwd: process.cwd(),
			lintOnBuild: true,
			lintOnDev: true
		})
	]
});`;

const WEBPACK_SAMPLE = `import { CodelintWebpackPlugin } from "@yangzw/codelint-webpack";

export default {
	plugins: [
		new CodelintWebpackPlugin({
			cwd: process.cwd(),
			lintOnBuild: true,
			lintOnDev: true
		})
	]
};`;

const OPTIONS = [
	{ desc: "校验根目录，默认取当前工作目录（webpack 取 compiler.context）。", name: "cwd" },
	{ desc: "只校验这些文件或目录，不填就是整个项目。", name: "files" },
	{ desc: "构建前是否全量校验，默认 true。", name: "lintOnBuild" },
	{ desc: "开发阶段改文件是否实时校验，默认 true。", name: "lintOnDev" }
];

const VSCODE_SETTINGS = [
	{ desc: "启用 Codelint 的代码校验与自动修复，默认开启。", name: "codelint.enable" },
	{ desc: "保存文件时自动修复并格式化，默认开启；关掉后仍然会报错，只是不改文件。", name: "codelint.fixOnSave" },
	{ desc: "编辑文件时自动校验，默认开启。", name: "codelint.lintOnChange" },
	{ desc: "停止输入多少毫秒后触发校验，默认 300。", name: "codelint.lintDelay" }
];

const VSCODE_COMMANDS = [
	{ desc: "修复当前文件。", name: "Codelint: 修复当前文件" },
	{ desc: "保存并修复，绑在 Ctrl / Cmd + S 上。", name: "Codelint: 保存并修复" }
];

function PluginsPage(): ReactElement {
	return (
		<div>
			<p className="eyebrow">Integrations</p>
			<h1 className="display mt-5 text-[2.1rem] text-[#eef6f1] sm:text-[2.6rem]">插件与编辑器</h1>
			<p className="mt-5 max-w-2xl text-[15px] leading-[1.85] text-[#92a59b]">
				同一个 Lint 有六种接入形态：Node API、命令行、Vite 插件、webpack 插件、VS Code 扩展与 AI Skill。它们共用同一套规则、同一份配置、同一种输出。
			</p>
			<DocSection description="需要程序化调用时安装 API 包，行为与命令行完全一致。" index="01 / Node API" title="Node API">
				<DocCode code={API_INSTALL_COMMAND} title="安装 API" />
				<DocCode className="mt-4" code={API_SAMPLE} title="@yangzw/codelint-api" />
				<p className="mt-4 text-sm leading-relaxed text-[#92a59b]">
					两个函数都会自动修复并写回磁盘；<span className="font-mono text-[#cfe0d6]">runCodelintText</span> 只处理传入的文本，不碰文件。
				</p>
			</DocSection>
			<DocSection description="构建前跑一遍全量校验，发现 error 直接中断构建；开发阶段改文件实时校验。" index="02 / Vite" title="Vite 插件">
				<DocCode code={VITE_SAMPLE} title="vite.config.ts" />
				<DocTable caption="Vite 插件的配置项" className="mt-4" head={["选项", "作用"]} rows={OPTIONS.map(item => [item.name, item.desc])} />
			</DocSection>
			<DocSection description="构建前全量校验，error 写入 compilation.errors 让构建失败；dev / watch 阶段变更文件实时校验并写入 warnings。" index="03 / webpack" title="webpack 插件">
				<DocCode code={WEBPACK_SAMPLE} title="webpack.config.js" />
				<DocTable caption="webpack 插件的配置项" className="mt-4" head={["选项", "作用"]} rows={OPTIONS.map(item => [item.name, item.desc])} />
			</DocSection>
			<DocSection description="以 VSIX 形式分发，插件把依赖原样打包进去，不需要在项目里安装任何依赖。" index="04 / VS Code" title="VS Code 扩展">
				<div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-6">
					<p className="text-base font-semibold text-[#eef6f1]">装扩展</p>
					<p className="mt-2 text-sm leading-relaxed text-[#92a59b]">
						扩展还没上架 Marketplace，可以先从源码打一个 VSIX：在仓库根目录执行 <span className="font-mono text-[#cfe0d6]">pnpm run pack</span>，产物是 <span className="font-mono text-[#cfe0d6]">packages/vscode/dist/codelint-1.0.0.vsix</span>，然后在 VS Code 里执行「扩展：从 VSIX 安装」。
					</p>
					<DocCode
						className="mt-4" code={`cd packages/vscode/dist
code --install-extension codelint-1.0.0.vsix`} title="命令行安装"
					/>
				</div>
				<div className="mt-6">
					<p className="text-base font-semibold text-[#eef6f1]">命令</p>
					<div className="mt-3 grid gap-3">
						{VSCODE_COMMANDS.map(item => (
							<div key={item.name} className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
								<p className="font-mono text-[13px] text-[#46ec9d]">{item.name}</p>
								<p className="mt-1 text-sm text-[#92a59b]">{item.desc}</p>
							</div>
						))}
					</div>
				</div>
				<div className="mt-6">
					<p className="text-base font-semibold text-[#eef6f1]">设置项</p>
					<DocTable caption="VS Code 扩展的设置项" className="mt-3" head={["设置", "作用"]} rows={VSCODE_SETTINGS.map(item => [item.name, item.desc])} />
				</div>
				<div className="mt-6 grid gap-4 sm:grid-cols-3">
					<div className="card p-5">
						<p className="text-sm font-semibold text-[#eef6f1]">打开即诊断</p>
						<p className="mt-2 text-sm leading-relaxed text-[#92a59b]">文件打开就校验，问题直接标在编辑器里。</p>
					</div>
					<div className="card p-5">
						<p className="text-sm font-semibold text-[#eef6f1]">保存即修复</p>
						<p className="mt-2 text-sm leading-relaxed text-[#92a59b]">一次保存合成一次撤销，不会把撤销栈弄乱。</p>
					</div>
					<div className="card p-5">
						<p className="text-sm font-semibold text-[#eef6f1]">行尾空格高亮</p>
						<p className="mt-2 text-sm leading-relaxed text-[#92a59b]">多余的行尾空格会被标出来，并在保存修复时一起清掉。</p>
					</div>
				</div>
			</DocSection>
		</div>
	);
}

export default PluginsPage;