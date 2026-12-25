import type { Metadata } from "next";
import type { ReactElement } from "react";
import Link from "next/link";

export const metadata: Metadata = {
	robots: {
		follow: false,
		index: false
	},
	title: "404 · 页面不存在"
};

export default function NotFound(): ReactElement {
	return (
		<main className="flex min-h-[70vh] items-center py-32" id="main">
			<div className="shell">
				<p className="eyebrow">404 / Not Found</p>
				<h1 className="display mt-6 text-[2.2rem] text-[#eef6f1] sm:text-[3rem]">这个页面不存在</h1>
				<p className="mt-5 max-w-xl text-[15px] leading-[1.85] text-[#92a59b]">
					链接可能已经失效。去首页看看 Codelint 是什么，或者直接读文档。
				</p>
				<div className="mt-9 flex flex-col gap-3 sm:flex-row">
					<Link className="btn btn-primary" href="/">
						回到首页
					</Link>
					<Link className="btn btn-ghost" href="/docs">
						看文档
					</Link>
				</div>
			</div>
		</main>
	);
}