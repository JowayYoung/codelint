import type { ResolvedCodelintConfig } from "@codelint/api";
import { statSync } from "node:fs";
import { defaultCodelintConfig, findConfigFile, loadCodelintConfig, resolveCodelintConfig } from "@codelint/api";

interface ConfigSnapshot {
	mtime: number
	path: string
	resolved: ResolvedCodelintConfig
}

class ConfigService {
	private snapshot: ConfigSnapshot | null = null;
	constructor(private readonly root: string) {}
	async getConfig(): Promise<ResolvedCodelintConfig> {
		const path = findConfigFile(this.root);
		if (!path) {
			this.snapshot = null;
			return defaultCodelintConfig();
		}
		const mtime = statSync(path).mtimeMs;
		if (this.snapshot?.path === path && this.snapshot.mtime === mtime) {
			return this.snapshot.resolved;
		}
		const resolved = resolveCodelintConfig(await loadCodelintConfig(path));
		this.snapshot = { mtime, path, resolved };
		return resolved;
	}
}

export { ConfigService };