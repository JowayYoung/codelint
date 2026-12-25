import type { ReactElement } from "react";

import { Reveal } from "@/components/widget";

const REASONS = [
	{
		body: "单引号与双引号混用、Tab 与空格打架、import 乱序、随手留下的注释，等等。AI 每生成一轮就多漂一点，几十轮迭代后，仓库就成了一座没人敢重构的屎山。",
		title: "风格漂移，比人写时代更快"
	},
	{
		body: "Prompt 会被遗忘，配置文件会各自为政。Codelint 将规则与预设全部内置，不读取项目里任何与校验相关的配置文件，所有仓库、所有 AI 默认用同一把尺；要改也只改配置里的开关与忽略路径。",
		title: "规矩要写死在工具里，而不是提示词里"
	},
	{
		body: "配合 @yangzw/codelint-skill，AI 写完代码后自己校验、自动修复、复检到退出码 0。修不完的当场列出来，不用等到下一个会话才发现。",
		title: "让 AI 自己闭环，错误不跨会话"
	}
];

export function Why(): ReactElement {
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
								代码的门槛不能没有。
							</h2>
							<p className="mt-6 max-w-md text-[15px] leading-[1.85] text-[#92a59b]">
								当代码绝大多数由 AI 生成，我们不再逐行追究「人怎么写」，但是必须回答「写成什么样」。规范不再是个人偏好，而是仓库还能被继续迭代的底线。
							</p>
							<div className="mt-10 rounded-xl border border-white/[0.07] bg-white/[0.02] p-5">
								<p className="mono-label">设计前提</p>
								<p className="mt-3 text-sm leading-[1.85] text-[#92a59b]">
									代码主要由 AI 生成，所以规则必须写死在工具里。提示词会被遗忘，工具不会；下一个接手的人不会记得你当初在提示词里说过什么，但他会装同一个工具。
								</p>
							</div>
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