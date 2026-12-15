import { existsSync } from "node:fs";
import { execSync } from "node:child_process";

// 只有在源码仓库里才初始化 git hooks，避免安装本包的使用者项目被改动
if (existsSync(".git")) {
	execSync("husky", { stdio: "inherit" });
}