import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

if (existsSync(".git")) {
	spawnSync("husky", { shell: true, stdio: "inherit" });
}