import type { Metadata, Viewport } from "next";
import type { ReactElement, ReactNode } from "react";

import { RevealObserver } from "../components";
import { SITE_URL } from "../lib";
import "./globals.css";

interface RootLayoutProps {
	children: ReactNode
}

const TITLE = "Codelint — 给 AI 时代的代码立下规矩";
const DESCRIPTION = "Codelint 是一个 Lint：将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖，一个 Lint 完成 Check、Fix 和 Format。规则内置、自动修复、统一输出，让 AI 写完代码后自己校验并修复到通过。";

const metadata: Metadata = {
	alternates: {
		canonical: SITE_URL
	},
	description: DESCRIPTION,
	icons: {
		icon: [
			{ rel: "icon", type: "image/svg+xml", url: "/logo.svg" },
			{ rel: "icon", type: "image/png", url: "/icon.png" },
			{ rel: "apple-touch-icon", type: "image/png", url: "/icon.png" }
		]
	},
	keywords: ["codelint", "代码规范", "代码校验", "格式化", "lint", "自动修复", "AI 编程", "eslint", "prettier", "stylelint", "markdownlint", "jsonlint", "yamllint", "htmllint"],
	metadataBase: new URL(SITE_URL),
	openGraph: {
		description: "七个校验器收进一个依赖，规则内置、自动修复、统一输出。让 AI 写完代码后自己跑完最后一公里。",
		title: TITLE,
		type: "website",
		url: SITE_URL
	},
	title: TITLE
};

const viewport: Viewport = {
	themeColor: "#050807"
};

function RootLayout({ children }: RootLayoutProps): ReactElement {
	return (
		<html className="scroll-smooth" lang="zh-CN">
			<body className="antialiased">
				{children}
				<RevealObserver />
			</body>
		</html>
	);
}

export default RootLayout;

export type { RootLayoutProps };
export { metadata, viewport };