import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { argv } from "node:process";

import { generateLogo } from "./genlogo.ts";

const ROOT = resolve(".");
const REPO = resolve(ROOT, "../..");
const STAGE = mkdtempSync(join(tmpdir(), "codelint-vsix-"));
const PAYLOAD = join(STAGE, "payload");
const PUBLISH = argv.includes("--publish");

interface Manifest {
	dependencies?: Record<string, string>
	displayName?: string
	files?: string[]
	main?: string
	name: string
	private?: boolean
	scripts?: Record<string, string>
	version: string
}

function readManifest(): Manifest {
	return JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as Manifest;
}

function buildWorkspace(): void {
	const result = spawnSync("pnpm", ["-r", "--if-present", "run", "build"], {
		cwd: REPO,
		stdio: "inherit"
	});
	if (result.status !== 0) {
		throw new Error("构建工作区失败");
	}
}

function deployPayload(): void {
	const result = spawnSync("pnpm", ["--config.node-linker=hoisted", "--filter", "@codelint/vscode", "deploy", "--prod", PAYLOAD], {
		cwd: REPO,
		encoding: "utf8",
		stdio: "inherit"
	});
	if (result.status !== 0) {
		throw new Error("pnpm deploy 装配生产依赖失败");
	}
	renameSync(join(PAYLOAD, "node_modules"), join(PAYLOAD, "dist", "node_modules"));
}

function stageManifest(): void {
	const manifest = readManifest();
	const staged: Record<string, unknown> = { ...manifest };
	delete staged.files;
	delete staged.private;
	delete staged.scripts;
	staged.displayName = "Codelint";
	staged.main = "./dist/extension.js";
	staged.name = "codelint";
	const dependencies = staged.dependencies as Record<string, string> | undefined;
	if (dependencies) {
		for (const name of Object.keys(dependencies)) {
			dependencies[name] = dependencies[name].replace(/^workspace:/, manifest.version);
		}
	}
	writeFileSync(join(PAYLOAD, "package.json"), `${JSON.stringify(staged, null, "\t")}\n`, "utf8");
}

function stageFiles(): void {
	for (const name of ["README.md", "LICENSE"]) {
		const source = join(REPO, name);
		if (!existsSync(source)) {
			continue;
		}
		const destination = join(PAYLOAD, name);
		mkdirSync(dirname(destination), { recursive: true });
		cpSync(source, destination);
	}
	cpSync(join(ROOT, ".vscodeignore"), join(PAYLOAD, ".vscodeignore"));
}

function runVsce(args: string[]): void {
	const result = spawnSync(resolve(REPO, "node_modules/.bin/vsce"), args, {
		cwd: PAYLOAD,
		encoding: "utf8"
	});
	process.stdout.write(result.stdout ?? "");
	process.stderr.write(result.stderr ?? "");
	if (result.status !== 0) {
		throw new Error(`vsce ${args[0]} 执行失败`);
	}
}

function packageExtension(): void {
	if (PUBLISH) {
		runVsce(["publish", "--no-dependencies"]);
		return;
	}
	runVsce(["package", "--no-dependencies"]);
	const manifest = readManifest();
	const target = resolve(ROOT, "dist", `codelint-${manifest.version}.vsix`);
	mkdirSync(dirname(target), { recursive: true });
	cpSync(join(PAYLOAD, `codelint-${manifest.version}.vsix`), target);
}

try {
	generateLogo();
	buildWorkspace();
	deployPayload();
	stageManifest();
	stageFiles();
	packageExtension();
} finally {
	rmSync(STAGE, { force: true, recursive: true });
}