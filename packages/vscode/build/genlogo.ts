import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(".");
const SOURCE = resolve(ROOT, "public/logo.svg");
const TARGET_DARK_SVG = resolve(ROOT, "public/logo-dark.svg");
const TARGET_PNG = resolve(ROOT, "public/icon.png");

const PALETTE = [
	["#18181b", "#f4f4f5"],
	["#34d399", "#059669"],
	["#52525b", "#a1a1aa"]
];

function toDarkTheme(svg: string): string {
	return PALETTE.reduce((result, [light, dark]) => result.replaceAll(light, dark), svg);
}

function rasterize(target: string): void {
	const result = spawnSync("sips", ["-s", "format", "png", SOURCE, "--out", target], { encoding: "utf8" });
	if (result.error) {
		throw new Error("找不到 sips，无法在当前系统上光栅化 SVG");
	}
	if (result.status !== 0) {
		throw new Error("sips 光栅化失败");
	}
}

const svg = readFileSync(SOURCE, "utf8");
writeFileSync(TARGET_DARK_SVG, toDarkTheme(svg), "utf8");
rasterize(TARGET_PNG);
console.log(`已生成 ${TARGET_DARK_SVG}`);
console.log(`已生成 ${TARGET_PNG}`);