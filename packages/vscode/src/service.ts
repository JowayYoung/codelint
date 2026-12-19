import type { ResolvedCodelintConfig, TextLintResult } from "@codelint/api";
import { statSync } from "node:fs";
import { defaultCodelintConfig, findConfigFile, loadCodelintConfig, resolveCodelintConfig, runCodelintText } from "@codelint/api";

interface ConfigSnapshot {
	mtime: number
	path: string
	resolved: ResolvedCodelintConfig
}

class LintService {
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
	async lintText(filePath: string, text: string, fix: boolean): Promise<TextLintResult> {
		const config = await this.getConfig();
		return await runCodelintText({ config, cwd: this.root, filePath, fix, text });
	}
}

export { LintService };