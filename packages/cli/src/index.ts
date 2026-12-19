#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { argv, exit, version } from "node:process";
import { fileURLToPath } from "node:url";
import Chalk from "chalk";
import Semver from "semver";

import { CMD_TEXT } from "./langs";
import { createProgram } from "./program";

if (Semver.lt(version, "v26.0.0")) {
	console.log(CMD_TEXT.judgeNode);
	exit(1);
}

if (argv.includes("-p") || argv.includes("--plain")) {
	Chalk.level = 0;
}

const root = dirname(fileURLToPath(import.meta.url));
const packagePath = resolve(root, "../package.json");
const packageInfo = existsSync(packagePath) ? JSON.parse(readFileSync(packagePath, "utf8")) : {};
const packageVersion: string = packageInfo.version ?? "1.0.0";

createProgram(packageVersion).parse(argv);