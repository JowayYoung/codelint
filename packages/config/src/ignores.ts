import type { LinterName } from "./names";

const BUILTIN_IGNORES = [
	".git",
	".next",
	"coverage",
	"dist",
	"dist-vscode",
	"node_modules"
];

const LOCK_IGNORES = [
	"*.lock",
	"*.lockb",
	"*.lockfile",
	"*.lock.json",
	"*.opam.locked",
	".terraform.lock.hcl",
	"cabal.project.freeze",
	"Cartfile.resolved",
	"conda-lock.yml",
	"cpanfile.snapshot",
	"gems.locked",
	"go.sum",
	"go.work.sum",
	"Manifest.toml",
	"npm-shrinkwrap.json",
	"Package.resolved",
	"package-lock.json",
	"packages-lock.json",
	"pnpm-lock.yaml",
	"project.assets.json",
	"pylock.toml",
	"vcpkg-lock.json"
];

const DEFAULT_IGNORES: Record<LinterName, string[]> = {
	eslint: [],
	htmllint: [],
	jsonlint: ["*.min.json"],
	markdownlint: [],
	prettier: [],
	stylelint: [],
	yamllint: []
};

export { BUILTIN_IGNORES, DEFAULT_IGNORES, LOCK_IGNORES };