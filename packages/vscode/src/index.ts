import type { LinterName } from "@yangzw/codelint-api/light";
import type { TextDocument } from "vscode";
import { dirname } from "node:path";
import { LINTER_NAMES } from "@yangzw/codelint-api/light";
import * as vscode from "vscode";

import { LintClient } from "./client";
import { toDiagnostic } from "./diagnostic";
import { TrailingSpaces } from "./trailing";

const LINT_DELAY = 300;
const MAX_TEXT_LENGTH = 1_000_000;
const NOTHING_TO_FIX = "Codelint：未发现可修复的问题";
const DISABLED_TEXT = "Codelint：已禁用，请在设置中开启";
const FIX_ACTION_TITLE = "Codelint：修复所有可自动修复的问题";
const SUPPORTED_SCHEMES = new Set(["file", "vscode-userdata"]);

interface DocumentState {
	generation: number
	needsFix?: boolean
	version: number
}

function getSetting<T>(key: string, fallback: T): T {
	return vscode.workspace.getConfiguration("codelint").get<T>(key, fallback);
}

function isSupported(document: TextDocument): boolean {
	return SUPPORTED_SCHEMES.has(document.uri.scheme);
}

function createEdit(document: TextDocument, text: string, content: string): vscode.TextEdit {
	let start = 0;
	const limit = Math.min(text.length, content.length);
	while (start < limit && text[start] === content[start]) {
		start++;
	}
	let textEnd = text.length;
	let contentEnd = content.length;
	while (textEnd > start && contentEnd > start && text[textEnd - 1] === content[contentEnd - 1]) {
		textEnd--;
		contentEnd--;
	}
	const range = new vscode.Range(document.positionAt(start), document.positionAt(textEnd));
	return vscode.TextEdit.replace(range, content.slice(start, contentEnd));
}

function isOwnDiagnostic(diagnostic: vscode.Diagnostic): boolean {
	const source = diagnostic.source;
	if (!source) {
		return false;
	}
	return source === "codelint" || LINTER_NAMES.includes(source as LinterName);
}

export function activate(context: vscode.ExtensionContext): void {
	const client = new LintClient();
	const diagnostics = vscode.languages.createDiagnosticCollection("codelint");
	const states = new Map<string, DocumentState>();
	const timers = new Map<string, ReturnType<typeof setTimeout>>();
	const trailing = new TrailingSpaces();
	const savingDocuments = new WeakSet<TextDocument>();
	function getRoot(document: TextDocument): string {
		const folder = vscode.workspace.getWorkspaceFolder(document.uri);
		return folder?.uri.fsPath ?? dirname(document.uri.fsPath);
	}
	function invalidate(document: TextDocument): void {
		const key = document.uri.toString();
		const state = states.get(key);
		if (state) {
			state.generation++;
			state.needsFix = undefined;
			state.version = document.version;
			return;
		}
		states.set(key, { generation: 1, version: document.version });
	}
	function isClean(document: TextDocument): boolean {
		const state = states.get(document.uri.toString());
		return state?.version === document.version && state.needsFix === false;
	}
	async function lintDocument(document: TextDocument): Promise<void> {
		if (!getSetting("enable", true) || !getSetting("lintOnChange", true) || !isSupported(document)) {
			return;
		}
		const text = document.getText();
		if (text.length > MAX_TEXT_LENGTH) {
			return;
		}
		const key = document.uri.toString();
		let state = states.get(key);
		if (!state) {
			state = { generation: 0, version: document.version };
			states.set(key, state);
		}
		const generation = state.generation;
		try {
			const response = await client.request({
				filePath: document.uri.fsPath,
				fix: false,
				root: getRoot(document),
				text
			});
			const current = states.get(key);
			if (current?.generation !== generation || document.isClosed) {
				return;
			}
			if (response.error) {
				diagnostics.delete(document.uri);
				return;
			}
			diagnostics.set(document.uri, response.problems.map(problem => toDiagnostic(problem)));
			current.needsFix = response.needsFix;
			current.version = document.version;
		} catch {
			const current = states.get(key);
			if (current?.generation === generation) {
				diagnostics.delete(document.uri);
			}
		}
	}
	async function requestFix(document: TextDocument, text: string): Promise<string | null> {
		if (text.length > MAX_TEXT_LENGTH) {
			return null;
		}
		try {
			const response = await client.request({
				filePath: document.uri.fsPath,
				fix: true,
				root: getRoot(document),
				text
			});
			if (response.error) {
				return null;
			}
			return response.content ?? null;
		} catch {
			return null;
		}
	}
	async function buildFixEdit(document: TextDocument): Promise<vscode.TextEdit | null> {
		const text = document.getText();
		const version = document.version;
		const content = await requestFix(document, text);
		if (content === null || content === text || document.version !== version) {
			return null;
		}
		return createEdit(document, text, content);
	}
	async function buildSaveEdit(document: TextDocument): Promise<vscode.TextEdit[]> {
		if (isClean(document)) {
			return [];
		}
		const edit = await buildFixEdit(document);
		return edit ? [edit] : [];
	}
	async function buildFix(document: TextDocument): Promise<vscode.TextEdit[]> {
		if (!getSetting("enable", true)) {
			return [];
		}
		const edit = await buildFixEdit(document);
		return edit ? [edit] : [];
	}
	context.subscriptions.push(client);
	context.subscriptions.push(diagnostics);
	context.subscriptions.push(trailing);
	context.subscriptions.push(vscode.workspace.onDidOpenTextDocument(document => {
		if (trailing.live) {
			trailing.scheduleHighlight();
		}
		invalidate(document);
		void lintDocument(document);
	}));
	context.subscriptions.push(vscode.workspace.onDidChangeTextDocument(event => {
		if (trailing.live) {
			trailing.scheduleHighlight();
		}
		invalidate(event.document);
		if (!getSetting("enable", true) || !getSetting("lintOnChange", true) || !isSupported(event.document)) {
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
		}, getSetting("lintDelay", LINT_DELAY)));
	}));
	context.subscriptions.push(vscode.workspace.onDidCloseTextDocument(document => {
		diagnostics.delete(document.uri);
		const key = document.uri.toString();
		states.delete(key);
		const timer = timers.get(key);
		if (timer) {
			clearTimeout(timer);
			timers.delete(key);
		}
	}));
	context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(event => {
		if (!event.affectsConfiguration("codelint")) {
			return;
		}
		trailing.highlightVisibleEditors();
		if (!getSetting("enable", true)) {
			for (const timer of timers.values()) {
				clearTimeout(timer);
			}
			timers.clear();
			states.clear();
			diagnostics.clear();
			return;
		}
		const active = vscode.window.activeTextEditor?.document;
		const documents = [...vscode.workspace.textDocuments];
		if (active) {
			documents.sort((left, right) => left === active ? -1 : right === active ? 1 : 0);
		}
		for (const document of documents) {
			invalidate(document);
			void lintDocument(document);
		}
	}));
	context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(editor => {
		if (editor && trailing.live) {
			trailing.highlight(editor);
		}
	}));
	context.subscriptions.push(vscode.workspace.onWillSaveTextDocument(event => {
		if (savingDocuments.has(event.document)) {
			savingDocuments.delete(event.document);
			return;
		}
		if (!getSetting("enable", true)) {
			return;
		}
		if (!getSetting("fixOnSave", true) || !isSupported(event.document)) {
			return;
		}
		event.waitUntil(buildSaveEdit(event.document));
	}));
	context.subscriptions.push(vscode.commands.registerCommand("codelint.save", async() => {
		const editor = vscode.window.activeTextEditor;
		if (editor && getSetting("enable", true) && getSetting("fixOnSave", true) && isSupported(editor.document)) {
			const edits = await buildFix(editor.document);
			if (edits.length > 0) {
				await editor.edit(builder => {
					for (const edit of edits) {
						builder.replace(edit.range, edit.newText);
					}
				});
			}
			savingDocuments.add(editor.document);
		}
		try {
			await vscode.commands.executeCommand("workbench.action.files.save");
		} finally {
			if (editor) {
				savingDocuments.delete(editor.document);
			}
		}
	}));
	context.subscriptions.push(vscode.commands.registerCommand("codelint.fixFile", async() => {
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
		invalidate(document);
		void lintDocument(document);
	}
	trailing.highlightVisibleEditors();
	if (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
		client.warmup();
	}
}