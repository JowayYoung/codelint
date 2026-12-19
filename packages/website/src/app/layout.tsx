import type { Metadata, Viewport } from "next";
import type { ReactElement, ReactNode } from "react";

import { RevealObserver } from "../components";
import { SITE_URL } from "../lib";
import "./globals.css";

interface RootLayoutProps {
	children: ReactNode
}

const TITLE = "codelint | 一个包管好仓库里所有代码的风格";
const DESCRIPTION = "codelint 把 Eslint、Stylelint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖。一个配置文件，一条命令，自动校验并修复代码风格。";

const metadata: Metadata = {
	alternates: {
		canonical: SITE_URL
	},
	description: DESCRIPTION,
	icons: {
		icon: [
			{ rel: "icon", type: "image/svg+xml", url: "/logo.svg" },
			{ media: "(prefers-color-scheme: dark)", rel: "icon", type: "image/svg+xml", url: "/logo-dark.svg" },
			{ rel: "icon", type: "image/png", url: "/icon.png" },
			{ rel: "apple-touch-icon", type: "image/png", url: "/icon.png" }
		]
	},
	metadataBase: new URL(SITE_URL),
	openGraph: {
		description: "一个依赖，一个配置文件，一条命令，自动校验并修复代码风格。",
		title: TITLE,
		type: "website",
		url: SITE_URL
	},
	title: TITLE
};

const viewport: Viewport = {
	themeColor: [
		{ color: "#ffffff", media: "(prefers-color-scheme: light)" },
		{ color: "#09090b", media: "(prefers-color-scheme: dark)" }
	]
};

function RootLayout({ children }: RootLayoutProps): ReactElement {
	return (
		<html className="scroll-smooth" lang="zh-CN">
			<body className="bg-white font-sans text-zinc-900 antialiased selection:bg-emerald-200 selection:text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 dark:selection:bg-emerald-500/30 dark:selection:text-zinc-50">
				{children}
				<RevealObserver />
			</body>
		</html>
	);
}

export default RootLayout;

export type { RootLayoutProps };
export { metadata, viewport };