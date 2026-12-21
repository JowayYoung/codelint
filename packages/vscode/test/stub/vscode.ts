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

class TextEdit {
	constructor(
		public range: Range,
		public newText: string
	) {}
	static replace(range: Range, newText: string): TextEdit {
		return new TextEdit(range, newText);
	}
}

class WorkspaceEdit {
	readonly entries: Array<{ newText: string; range: Range; uri: unknown }> = [];
	replace(uri: unknown, range: Range, newText: string): void {
		this.entries.push({ newText, range, uri });
	}
}

class CodeAction {
	edit?: WorkspaceEdit;
	isPreferred?: boolean;
	constructor(
		public title: string,
		public kind?: string
	) {}
}

class EventHub<T> {
	private readonly listeners: Array<(value: T) => void> = [];
	add(listener: (value: T) => void): { dispose: () => void } {
		this.listeners.push(listener);
		return {
			dispose: () => {
				const index = this.listeners.indexOf(listener);
				if (index >= 0) {
					this.listeners.splice(index, 1);
				}
			}
		};
	}
	clear(): void {
		this.listeners.length = 0;
	}
	fire(value: T): void {
		for (const listener of [...this.listeners]) {
			listener(value);
		}
	}
}

const CodeActionKind = {
	QuickFix: "quickfix"
};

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

interface FakeUri {
	fsPath: string
	scheme: string
	toString: () => string
}

function createUri(fsPath: string, scheme = "file"): FakeUri {
	return {
		fsPath,
		scheme,
		toString: () => `${scheme}://${fsPath}`
	};
}

interface FakeDocument {
	isClosed: boolean
	languageId: string
	uri: FakeUri
	version: number
	getText: () => string
	positionAt: (offset: number) => Position
}

function createDocument(text: string, options: { languageId?: string; path?: string; scheme?: string; version?: number } = {}): FakeDocument {
	return {
		isClosed: false,
		languageId: options.languageId ?? "typescript",
		uri: createUri(options.path ?? "/tmp/a.ts", options.scheme ?? "file"),
		version: options.version ?? 1,
		getText: () => text,
		positionAt: (offset: number) => {
			const lines = text.slice(0, offset).split("\n");
			return new Position(lines.length - 1, (lines[lines.length - 1] ?? "").length);
		}
	};
}

const openEvent = new EventHub<FakeDocument>();
const changeEvent = new EventHub<{ document: FakeDocument }>();
const closeEvent = new EventHub<FakeDocument>();
const configEvent = new EventHub<{ affectsConfiguration: (section: string) => boolean }>();
const editorEvent = new EventHub<unknown>();
const saveEvent = new EventHub<{ document: FakeDocument; waitUntil: (edit: unknown) => void }>();

const statusMessages: string[] = [];

const registeredCommands = new Map<string, (...args: unknown[]) => unknown>();
const executedCommands: string[] = [];

const diagnosticCollections: Array<{ clear: () => void; delete: (uri: unknown) => void; dispose: () => void; get: (uri: unknown) => unknown; set: (uri: unknown, value: unknown) => void }> = [];

const workspace = {
	textDocuments: [] as FakeDocument[],
	workspaceFolders: [] as Array<{ uri: FakeUri }>,
	getConfiguration: (section: string) => ({
		get: <T>(key: string, fallback: T): T => {
			const full = section ? `${section}.${key}` : key;
			const value = settings.get(full);
			return (value === undefined ? fallback : value) as T;
		}
	}),
	getWorkspaceFolder: (uri: FakeUri) => workspace.workspaceFolders.find(item => uri.fsPath.startsWith(item.uri.fsPath)),
	onDidChangeConfiguration: (listener: (value: { affectsConfiguration: (section: string) => boolean }) => void) => configEvent.add(listener),
	onDidChangeTextDocument: (listener: (value: { document: FakeDocument }) => void) => changeEvent.add(listener),
	onDidCloseTextDocument: (listener: (value: FakeDocument) => void) => closeEvent.add(listener),
	onDidOpenTextDocument: (listener: (value: FakeDocument) => void) => openEvent.add(listener),
	onWillSaveTextDocument: (listener: (value: { document: FakeDocument; waitUntil: (edit: unknown) => void }) => void) => saveEvent.add(listener)
};

const window = {
	activeTextEditor: undefined as unknown,
	visibleTextEditors: [] as unknown[],
	createTextEditorDecorationType: () => ({
		dispose: () => undefined
	}),
	onDidChangeActiveTextEditor: (listener: (value: unknown) => void) => editorEvent.add(listener),
	setStatusBarMessage: (message: string) => {
		statusMessages.push(message);
		return { dispose: () => undefined };
	}
};

const languages = {
	createDiagnosticCollection: () => {
		const store = new Map<string, unknown>();
		const collection = {
			clear: () => {
				store.clear();
			},
			delete: (uri: unknown) => {
				store.delete(String(uri));
			},
			dispose: () => {
				store.clear();
			},
			get: (uri: unknown) => store.get(String(uri)),
			set: (uri: unknown, value: unknown) => {
				store.set(String(uri), value);
			}
		};
		diagnosticCollections.push(collection);
		return collection;
	},
	registerCodeActionsProvider: () => ({
		dispose: () => undefined
	})
};

const commands = {
	executeCommand: async(command: string) => {
		executedCommands.push(command);
		return await Promise.resolve();
	},
	registerCommand: (command: string, callback: (...args: unknown[]) => unknown) => {
		registeredCommands.set(command, callback);
		return { dispose: () => undefined };
	}
};

function fireChangeConfiguration(section: string): void {
	configEvent.fire({ affectsConfiguration: (target: string) => target === section || section.startsWith(target) });
}

function fireCloseDocument(document: FakeDocument): void {
	closeEvent.fire(document);
}

function fireOpenDocument(document: FakeDocument): void {
	openEvent.fire(document);
}

async function fireSaveDocument(document: FakeDocument): Promise<unknown[]> {
	const pending: unknown[] = [];
	saveEvent.fire({
		document,
		waitUntil: (edit: unknown) => {
			pending.push(edit);
		}
	});
	const resolved = await Promise.all(pending);
	return resolved.flat();
}

function fireTextChange(document: FakeDocument): void {
	changeEvent.fire({ document });
}

function resetStub(): void {
	resetSettings();
	statusMessages.length = 0;
	registeredCommands.clear();
	diagnosticCollections.length = 0;
	executedCommands.length = 0;
	workspace.textDocuments = [];
	workspace.workspaceFolders = [];
	window.activeTextEditor = undefined;
	window.visibleTextEditors = [];
	openEvent.clear();
	changeEvent.clear();
	closeEvent.clear();
	configEvent.clear();
	editorEvent.clear();
	saveEvent.clear();
}

export {
	CodeAction,
	CodeActionKind,
	Diagnostic,
	DiagnosticSeverity,
	Position,
	Range,
	TextEdit,
	WorkspaceEdit,
	commands,
	createDocument,
	createUri,
	diagnosticCollections,
	executedCommands,
	fireChangeConfiguration,
	fireCloseDocument,
	fireOpenDocument,
	fireSaveDocument,
	fireTextChange,
	languages,
	registeredCommands,
	resetSettings,
	resetStub,
	setSetting,
	statusMessages,
	window,
	workspace
};