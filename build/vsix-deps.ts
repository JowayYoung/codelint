import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { argv } from "node:process";

const ROOT = resolve(".");
const SOURCE = resolve(ROOT, "node_modules");
const PAYLOAD = resolve(ROOT, "dist-vscode");
const STAGE = mkdtempSync(join(tmpdir(), "easy-codelint-vsix-"));
const PUBLISH = argv.includes("--publish");

interface Manifest {
	files?: string[]
	name: string
	version: string
}

function readManifest(): Manifest {
	return JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8")) as Manifest;
}

function listPackages(): string[] {
	const result = spawnSync("npm", ["ls", "--production", "--parseable", "--depth=99999"], {
		cwd: ROOT,
		encoding: "utf8"
	});
	if (result.error) {
		throw result.error;
	}
	const packages = result.stdout.split("\n")
		.map(line => line.trim())
		.filter(line => line.length > 0 && resolve(line) !== ROOT);
	if (result.status !== 0 && packages.length === 0) {
		throw new Error(result.stderr || "获取生产依赖失败");
	}
	return packages;
}

function stageManifest(): void {
	const manifest = readManifest();
	const staged: Record<string, unknown> = { ...manifest };
	delete staged.files;
	staged.main = "./dist-vscode/extension.js";
	writeFileSync(join(STAGE, "package.json"), `${JSON.stringify(staged, null, "\t")}\n`, "utf8");
}

function stageFiles(): void {
	for (const name of ["README.md", "LICENSE", ".vscodeignore", "public/icon.png"]) {
		const destination = join(STAGE, name);
		mkdirSync(dirname(destination), { recursive: true });
		cpSync(resolve(ROOT, name), destination);
	}
	const target = join(STAGE, "dist-vscode");
	mkdirSync(target, { recursive: true });
	cpSync(join(PAYLOAD, "extension.js"), join(target, "extension.js"));
}

function stageDependencies(): void {
	const packages = listPackages();
	if (packages.length === 0) {
		throw new Error("未找到生产依赖，请先执行 npm install");
	}
	const target = join(STAGE, "dist-vscode/node_modules");
	mkdirSync(target, { recursive: true });
	for (const dir of packages) {
		const destination = join(target, relative(SOURCE, dir));
		mkdirSync(dirname(destination), { recursive: true });
		cpSync(dir, destination, { recursive: true });
	}
	console.log(`已装配 ${packages.length} 个生产依赖`);
}

function runVsce(args: string[]): void {
	const result = spawnSync(resolve(ROOT, "node_modules/.bin/vsce"), args, {
		cwd: STAGE,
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
	const target = resolve(ROOT, "dist-vscode", `${manifest.name}-${manifest.version}.vsix`);
	mkdirSync(dirname(target), { recursive: true });
	cpSync(join(STAGE, `${manifest.name}-${manifest.version}.vsix`), target);
}

try {
	stageManifest();
	stageFiles();
	stageDependencies();
	packageExtension();
} finally {
	rmSync(STAGE, { force: true, recursive: true });
}