import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEPLOY = resolve(dirname(fileURLToPath(import.meta.url)), "../dist/deploy.js");

if (!existsSync(DEPLOY)) {
	process.exit(0);
}

try {
	const { deployConfig } = await import(DEPLOY);
	const result = deployConfig();
	console.log(result.created
		? `[codelint] 已生成配置文件 ${result.path}`
		: `[codelint] 已存在配置文件 ${result.path}，未覆盖`);
} catch(error) {
	console.warn(`[codelint] 生成配置文件失败：${error instanceof Error ? error.message : String(error)}`);
}