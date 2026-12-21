interface Manifest {
	dependencies?: Record<string, string>
	devDependencies?: Record<string, string>
	displayName?: string
	files?: string[]
	main?: string
	name: string
	private?: boolean
	scripts?: Record<string, string>
	version: string
}

const WORKSPACE_PROTOCOL = /^workspace:\*$/;

function pinDependencies(dependencies: Record<string, string>, version: string): Record<string, string> {
	const pinned: Record<string, string> = {};
	for (const [name, range] of Object.entries(dependencies)) {
		pinned[name] = WORKSPACE_PROTOCOL.test(range) ? version : range;
	}
	return pinned;
}

function buildManifest(manifest: Manifest): Record<string, unknown> {
	const staged: Record<string, unknown> = { ...manifest };
	delete staged.devDependencies;
	delete staged.files;
	delete staged.private;
	delete staged.scripts;
	staged.displayName = "Codelint";
	staged.main = "./dist/extension.js";
	staged.name = "codelint";
	if (manifest.dependencies) {
		staged.dependencies = pinDependencies(manifest.dependencies, manifest.version);
	}
	return staged;
}

export type { Manifest };
export { buildManifest, pinDependencies };