import type { MetadataRoute } from "next";

import { SITE_URL } from "../lib";

const ROUTES = ["", "/docs", "/docs/rules", "/docs/cli", "/docs/plugins", "/docs/ai"];

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
	return ROUTES.map(route => ({
		changeFrequency: "weekly",
		lastModified: new Date(),
		priority: route === "" ? 1 : 0.7,
		url: `${SITE_URL}${route}`
	}));
}