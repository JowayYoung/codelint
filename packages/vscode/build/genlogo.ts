import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = resolve(".");
const SOURCE = resolve(ROOT, "public/logo.svg");
const TARGET_DARK_SVG = resolve(ROOT, "public/logo-dark.svg");
const TARGET_PNG = resolve(ROOT, "public/icon.png");
const SIZE = 512;

const PALETTE = [
	["#18181b", "#f4f4f5"],
	["#34d399", "#059669"],
	["#52525b", "#a1a1aa"]
];

function toDarkTheme(svg: string): string {
	return PALETTE.reduce((result, [light, dark]) => result.replaceAll(light, dark), svg);
}

function rasterize(svg: string, target: string): void {
	const stage = mkdtempSync(join(tmpdir(), "easy-codelint-logo-"));
	try {
		const file = join(stage, "logo.svg");
		writeFileSync(file, svg, "utf8");
		const result = spawnSync("qlmanage", ["-t", "-s", `${SIZE}`, "-o", stage, file], { encoding: "utf8" });
		if (result.error) {
			throw new Error("找不到 qlmanage，无法在当前系统上光栅化 SVG");
		}
		if (result.status !== 0) {
			throw new Error("qlmanage 光栅化失败");
		}
		copyFileSync(join(stage, "logo.svg.png"), target);
	} finally {
		rmSync(stage, { force: true, recursive: true });
	}
}

const svg = readFileSync(SOURCE, "utf8");
writeFileSync(TARGET_DARK_SVG, toDarkTheme(svg), "utf8");
rasterize(svg, TARGET_PNG);
console.log(`已生成 ${TARGET_DARK_SVG}`);
console.log(`已生成 ${TARGET_PNG}`);