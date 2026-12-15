import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

if (existsSync(".git")) {
	execSync("husky", { stdio: "inherit" });
}