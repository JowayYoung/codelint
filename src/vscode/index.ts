import type { TextDocument } from "vscode";
import { dirname, extname } from "node:path";
import * as vscode from "vscode";

import type { LinterName } from "../core";
import { getLinterNamesForFile, isPrettierScope, LINTER_NAMES } from "../core";
import { toDiagnostic } from "./diagnostic";
import { LintService } from "./service";
import { TrailingSpaces } from "./trailing";

const DEBOUNCE_DELAY = 300;
const MAX_TEXT_LENGTH = 1_000_000;
const NOTHING_TO_FIX = "easy-codelint：未发现可修复的问题";
const NOTHING_TO_TRIM = "easy-codelint：未发现行尾空格";
const DISABLED_TEXT = "easy-codelint：已禁用，请在设置中开启";
const FIX_ACTION_TITLE = "Easy Codelint：修复所有可自动修复的问题";

function getSetting<T>(key: string, fallback: T): T {
	return vscode.workspace.getConfiguration("easy-codelint").get<T>(key, fallback);
}

const SUPPORTED_SCHEMES = new Set(["file", "vscode-userdata"]);

function isSupported(document: TextDocument): boolean {
	if (!SUPPORTED_SCHEMES.has(document.uri.scheme)) {
		return false;
	}
	const filePath = document.uri.fsPath;
	if (getLinterNamesForFile(filePath).length > 0) {
		return true;
	}
	return extname(filePath) !== "" && isPrettierScope(filePath);
}

function fullRange(document: TextDocument): vscode.Range {
	const text = document.getText();
	return new vscode.Range(document.positionAt(0), document.positionAt(text.length));
}

function isOwnDiagnostic(diagnostic: vscode.Diagnostic): boolean {
	const source = diagnostic.source;
	if (!source) {
		return false;
	}
	return source === "easy-codelint" || LINTER_NAMES.includes(source as LinterName);
}

function activate(context: vscode.ExtensionContext): void {
	const diagnostics = vscode.languages.createDiagnosticCollection("easy-codelint");
	const trailing = new TrailingSpaces();
	const services = new Map<string, LintService>();
	const timers = new Map<string, ReturnType<typeof setTimeout>>();
	const generations = new Map<string, number>();
	function getService(document: TextDocument): LintService {
		const folder = vscode.workspace.getWorkspaceFolder(document.uri);
		const root = folder?.uri.fsPath ?? dirname(document.uri.fsPath);
		const cached = services.get(root);
		if (cached) {
			return cached;
		}
		const service = new LintService(root);
		services.set(root, service);
		return service;
	}
	function nextGeneration(document: TextDocument): { generation: number; key: string } {
		const key = document.uri.toString();
		const generation = (generations.get(key) ?? 0) + 1;
		generations.set(key, generation);
		return { generation, key };
	}
	function highlightEditors(document: TextDocument): void {
		for (const editor of vscode.window.visibleTextEditors) {
			if (editor.document === document) {
				trailing.highlight(editor);
			}
		}
	}
	async function lintDocument(document: TextDocument): Promise<void> {
		if (!getSetting("enable", true) || !isSupported(document)) {
			return;
		}
		const text = document.getText();
		if (text.length > MAX_TEXT_LENGTH) {
			return;
		}
		const { generation, key } = nextGeneration(document);
		try {
			const result = await getService(document).lintText(document.uri.fsPath, text, false);
			if (generations.get(key) === generation && !document.isClosed) {
				diagnostics.set(document.uri, result.problems.map(problem => toDiagnostic(problem)));
			}
		} catch {
			if (generations.get(key) === generation) {
				diagnostics.delete(document.uri);
			}
		}
	}
	async function computeFixedContent(document: TextDocument, text: string): Promise<string | null> {
		if (text.length > MAX_TEXT_LENGTH) {
			return null;
		}
		try {
			const result = await getService(document).lintText(document.uri.fsPath, text, true);
			return result.fixed ? result.content : text;
		} catch {
			return null;
		}
	}
	async function buildFix(document: TextDocument): Promise<vscode.TextEdit[]> {
		if (!getSetting("enable", true)) {
			return [];
		}
		const content = await computeFixedContent(document, document.getText());
		if (content === null || content === document.getText()) {
			return [];
		}
		return [vscode.TextEdit.replace(fullRange(document), content)];
	}
	async function buildSaveEdit(document: TextDocument, fixOnSave: boolean): Promise<vscode.TextEdit[]> {
		const text = document.getText();
		let content = trailing.shouldTrimOnSave(document) ? trailing.trimDocument(document) : text;
		if (fixOnSave) {
			content = await computeFixedContent(document, content) ?? content;
		}
		if (content === text) {
			return [];
		}
		return [vscode.TextEdit.replace(fullRange(document), content)];
	}
	context.subscriptions.push(diagnostics);
	context.subscriptions.push(trailing);
	context.subscriptions.push(vscode.workspace.onDidOpenTextDocument(document => {
		if (trailing.live) {
			highlightEditors(document);
		}
		void lintDocument(document);
	}));
	context.subscriptions.push(vscode.workspace.onDidChangeTextDocument(event => {
		if (trailing.live) {
			highlightEditors(event.document);
		}
		if (!getSetting("enable", true) || !isSupported(event.document)) {
			return;
		}
		const key = event.document.uri.toString();
		const timer = timers.get(key);
		if (timer) {
			clearTimeout(timer);
		}
		timers.set(key, setTimeout(() => {
			timers.delete(key);
			void lintDocument(event.document);
		}, DEBOUNCE_DELAY));
	}));
	context.subscriptions.push(vscode.workspace.onDidCloseTextDocument(document => {
		diagnostics.delete(document.uri);
		const key = document.uri.toString();
		generations.delete(key);
		const timer = timers.get(key);
		if (timer) {
			clearTimeout(timer);
			timers.delete(key);
		}
	}));
	context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(event => {
		if (!event.affectsConfiguration("easy-codelint")) {
			return;
		}
		trailing.refresh();
		trailing.highlightVisibleEditors();
		if (!getSetting("enable", true)) {
			for (const timer of timers.values()) {
				clearTimeout(timer);
			}
			timers.clear();
			generations.clear();
			diagnostics.clear();
			return;
		}
		for (const document of vscode.workspace.textDocuments) {
			void lintDocument(document);
		}
	}));
	context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(editor => {
		if (editor && trailing.live) {
			trailing.highlight(editor);
		}
	}));
	context.subscriptions.push(vscode.window.onDidChangeVisibleTextEditors(editors => {
		for (const editor of editors) {
			if (trailing.live) {
				trailing.highlight(editor);
			}
		}
	}));
	context.subscriptions.push(vscode.window.onDidChangeTextEditorSelection(event => {
		if (trailing.live && trailing.skipCurrentLine) {
			trailing.highlight(event.textEditor);
		}
	}));
	context.subscriptions.push(vscode.workspace.onWillSaveTextDocument(event => {
		if (!getSetting("enable", true)) {
			return;
		}
		const fixOnSave = getSetting("fixOnSave", true) && isSupported(event.document);
		const trimOnSave = trailing.shouldTrimOnSave(event.document);
		if (!fixOnSave && !trimOnSave) {
			return;
		}
		event.waitUntil(buildSaveEdit(event.document, fixOnSave));
	}));
	context.subscriptions.push(vscode.commands.registerCommand("easy-codelint.fixDocument", async() => {
		const editor = vscode.window.activeTextEditor;
		if (!editor) {
			return;
		}
		if (!getSetting("enable", true)) {
			vscode.window.setStatusBarMessage(DISABLED_TEXT, 3000);
			return;
		}
		const edits = await buildFix(editor.document);
		if (edits.length === 0) {
			vscode.window.setStatusBarMessage(NOTHING_TO_FIX, 3000);
			return;
		}
		await editor.edit(builder => {
			for (const edit of edits) {
				builder.replace(edit.range, edit.newText);
			}
		});
	}));
	async function trimTrailingSpaces(modifiedOnly: boolean): Promise<void> {
		const editor = vscode.window.activeTextEditor;
		if (!editor) {
			return;
		}
		const count = await trailing.trim(editor, modifiedOnly);
		if (!trailing.showStatusBarMessage) {
			return;
		}
		const text = count > 0 ? `easy-codelint：已删除 ${count} 处行尾空格` : NOTHING_TO_TRIM;
		vscode.window.setStatusBarMessage(text, 3000);
	}
	context.subscriptions.push(vscode.commands.registerCommand("easy-codelint.trimTrailingSpaces", async() => {
		await trimTrailingSpaces(false);
	}));
	context.subscriptions.push(vscode.commands.registerCommand("easy-codelint.trimTrailingSpacesInModifiedLines", async() => {
		await trimTrailingSpaces(true);
	}));
	context.subscriptions.push(vscode.commands.registerCommand("easy-codelint.highlightTrailingSpaces", () => {
		const editor = vscode.window.activeTextEditor;
		if (editor) {
			trailing.highlight(editor);
		}
	}));
	context.subscriptions.push(vscode.languages.registerCodeActionsProvider([{ scheme: "file" }, { scheme: "vscode-userdata" }], {
		async provideCodeActions(document, _range, context) {
			if (!getSetting("enable", true) || !isSupported(document)) {
				return [];
			}
			if (!context.diagnostics.some(diagnostic => isOwnDiagnostic(diagnostic))) {
				return [];
			}
			const edits = await buildFix(document);
			if (edits.length === 0) {
				return [];
			}
			const edit = new vscode.WorkspaceEdit();
			for (const item of edits) {
				edit.replace(document.uri, item.range, item.newText);
			}
			const action = new vscode.CodeAction(FIX_ACTION_TITLE, vscode.CodeActionKind.QuickFix);
			action.edit = edit;
			action.isPreferred = true;
			return [action];
		}
	}, {
		providedCodeActionKinds: [vscode.CodeActionKind.QuickFix]
	}));
	for (const document of vscode.workspace.textDocuments) {
		void lintDocument(document);
	}
	trailing.highlightVisibleEditors();
}

export { activate };