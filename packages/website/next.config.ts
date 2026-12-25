import type { NextConfig } from "next";

import { SITE_BASE_PATH } from "@/libs";

const nextConfig: NextConfig = {
	basePath: SITE_BASE_PATH,
	distDir: "dist",
	output: "export"
};

export default nextConfig;