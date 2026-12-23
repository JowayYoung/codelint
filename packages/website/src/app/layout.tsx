import type { Metadata, Viewport } from "next";
import type { ReactElement, ReactNode } from "react";

import { BackToTop, Footer, Header } from "../components";
import { OG_IMAGE_PATH, SITE_BASE_PATH, SITE_ORIGIN, SITE_URL } from "../lib";
import "./globals.css";

interface RootLayoutProps {
	children: ReactNode
}

const TITLE = "Codelint — 给 AI 时代的代码立下规矩";
const DESCRIPTION = "Codelint 是一个 Lint。将 Htmllint、Stylelint、Eslint、Markdownlint、Jsonlint、Yamllint 和 Prettier 收进同一个依赖，一个 Lint 完成 Check、Fix、Format 三个校验工作。规则内置、自动修复、统一输出，让 AI 写完代码后自己校验并修复到通过。";
const OG_DESCRIPTION = "七个校验器收进一个依赖，规则内置、自动修复、统一输出。让 AI 写完代码后自己跑完最后一公里。";

const metadata: Metadata = {
	alternates: {
		canonical: SITE_URL
	},
	description: DESCRIPTION,
	icons: {
		icon: [
			{ rel: "icon", type: "image/svg+xml", url: `${SITE_BASE_PATH}/logo.svg` },
			{ rel: "icon", type: "image/png", url: `${SITE_BASE_PATH}/icon.png` },
			{ rel: "apple-touch-icon", type: "image/png", url: `${SITE_BASE_PATH}/icon.png` }
		]
	},
	keywords: ["codelint", "代码规范", "代码校验", "格式化", "lint", "自动修复", "AI 编程", "eslint", "prettier", "stylelint", "markdownlint", "jsonlint", "yamllint", "htmllint"],
	metadataBase: new URL(SITE_ORIGIN),
	openGraph: {
		description: OG_DESCRIPTION,
		images: [
			{
				alt: "Codelint — 给 AI 时代的代码立下规矩",
				height: 630,
				url: OG_IMAGE_PATH,
				width: 1200
			}
		],
		locale: "zh_CN",
		siteName: "Codelint",
		title: TITLE,
		type: "website",
		url: SITE_URL
	},
	robots: {
		follow: true,
		index: true
	},
	title: TITLE,
	twitter: {
		card: "summary_large_image",
		description: OG_DESCRIPTION,
		images: [OG_IMAGE_PATH],
		title: TITLE
	}
};

const viewport: Viewport = {
	themeColor: "#050807"
};

const STRUCTURED_DATA = JSON.stringify({
	"@context": "https://schema.org",
	"@type": "SoftwareApplication",
	"applicationCategory": "DeveloperApplication",
	"description": OG_DESCRIPTION,
	"license": "https://opensource.org/licenses/MIT",
	"name": "Codelint",
	"operatingSystem": "Any",
	"softwareVersion": "1.0.0",
	"url": SITE_URL
});

function RootLayout({ children }: RootLayoutProps): ReactElement {
	return (
		<html lang="zh-CN">
			<body className="antialiased">
				<a className="skip-link" href="#main">
					跳到主要内容
				</a>
				<Header />
				{children}
				<Footer />
				<BackToTop />
				<script dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }} type="application/ld+json" />
			</body>
		</html>
	);
}

export default RootLayout;

export type { RootLayoutProps };
export { metadata, viewport };