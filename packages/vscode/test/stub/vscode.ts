class Position {
	constructor(
		public line: number,
		public character: number
	) {}
}

class Range {
	constructor(
		public start: Position,
		public end: Position
	) {}
}

class Diagnostic {
	code?: string;
	source?: string;
	constructor(
		public range: Range,
		public message: string,
		public severity: number
	) {}
}

const DiagnosticSeverity = {
	Error: 0,
	Warning: 1
};

const settings = new Map<string, unknown>();

function setSetting(key: string, value: unknown): void {
	settings.set(key, value);
}

function resetSettings(): void {
	settings.clear();
}

const workspace = {
	getConfiguration: (section: string) => ({
		get: <T>(key: string, fallback: T): T => {
			const full = section ? `${section}.${key}` : key;
			const value = settings.get(full);
			return (value === undefined ? fallback : value) as T;
		}
	})
};

const window = {
	visibleTextEditors: [] as unknown[],
	createTextEditorDecorationType: () => ({
		dispose: () => undefined
	})
};

export {
	Diagnostic,
	DiagnosticSeverity,
	Position,
	Range,
	resetSettings,
	setSetting,
	window,
	workspace
};