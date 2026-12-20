import type { ReactElement } from "react";

import { Reveal } from "../widgets";

const REASONS = [
	{
		body: "单引号和双引号混用、tab 与空格打架、import 乱序、随手留下的注释……AI 每生成一轮就多漂一点，几十轮迭代之后，仓库就成了一座没人敢重构的屎山。",
		title: "风格漂移，比人写时代更快"
	},
	{
		body: "Prompt 会被遗忘，配置文件会各自为政。Codelint 把规则与预设全部内置，不读取项目里任何 .eslintrc / .prettierrc，所有仓库、所有 AI 共用同一把尺。",
		title: "规矩要写死在工具里，而不是提示词里"
	},
	{
		body: "配合 @codelint/skill，AI 写完代码后自己校验、自动修复、复检到退出码 0。屎山也许还会长，但至少从源头上少了很多。",
		title: "让 AI 自己闭环，错误不跨会话"
	}
];

function Why(): ReactElement {
	return (
		<section className="relative py-24 sm:py-32" id="why">
			<div className="shell">
				<div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
					<div className="lg:col-span-5">
						<Reveal className="lg:sticky lg:top-28">
							<p className="eyebrow">01 / Why Now</p>
							<h2 className="display mt-6 text-[1.9rem] text-[#eef6f1] sm:text-4xl lg:text-[2.85rem]">
								AI 写代码的门槛没了，
								<br />
								代码的门槛不能没。
							</h2>
							<p className="mt-6 max-w-md text-[15px] leading-[1.85] text-[#92a59b]">
								当代码绝大多数由 AI 生成，我们不再逐行追究「人怎么写」，但必须回答「写成什么样」。规范不再是个人偏好，而是仓库还能被继续迭代的底线。
							</p>
							<figure className="mt-10 border-l-2 border-[#46ec9d]/60 pl-5">
								<blockquote className="text-lg font-medium leading-relaxed text-[#dcebe3]">
									代码怎么写越来越不重要，
									<br />
									但写成什么样，越来越重要。
								</blockquote>
								<figcaption className="mt-3 font-mono text-[11px] tracking-wide text-[#62746b]">— Codelint 的设计前提</figcaption>
							</figure>
						</Reveal>
					</div>
					<div className="lg:col-span-7">
						<div className="grid gap-4">
							{REASONS.map((reason, index) => (
								<Reveal key={reason.title} as="article" className="card card-hover p-6 sm:p-8" delay={index * 0.08}>
									<div className="flex items-start gap-5">
										<span className="pt-1 font-mono text-xs text-[#46ec9d]/80">0{index + 1}</span>
										<div className="min-w-0">
											<h3 className="text-lg font-semibold tracking-tight text-[#eef6f1] sm:text-xl">{reason.title}</h3>
											<p className="mt-3 text-sm leading-[1.85] text-[#92a59b] sm:text-[15px]">{reason.body}</p>
										</div>
									</div>
								</Reveal>
							))}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export { Why };