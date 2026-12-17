import type { TextDocument } from "vscode";
import { dirname } from "node:path";
import * as vscode from "vscode";

import { getLinterNamesForFile } from "../core";
import { toDiagnostic } from "./diagnostic";
import { LintService } from "./service";

const DEBOUNCE_DELAY = 300;
const MAX_TEXT_LENGTH = 1_000_000;
const NOTHING_TO_FIX = "easy-codelint：未发现可修复的问题";

function getSetting<T>(key: string, fallback: T): T {
	return vscode.workspace.getConfiguration("easy-codelint").get<T>(key, fallback);
}

function isSupported(document: TextDocument): boolean {
	if (document.uri.scheme !== "file") {
		return false;
	}
	return getLinterNamesForFile(document.uri.path).length > 0;
}

function fullRange(document: TextDocument): vscode.Range {
	const text = document.getText();
	return new vscode.Range(document.positionAt(0), document.positionAt(text.length));
}

function activate(context: vscode.ExtensionContext): void {
	const diagnostics = vscode.languages.createDiagnosticCollection("easy-codelint");
	const services = new Map<string, LintService>();
	const timers = new Map<string, ReturnType<typeof setTimeout>>();
	function getService(document: TextDocument): LintService {
		const folder = vscode.workspace.getWorkspaceFolder(document.uri);
		const root = folder?.uri.fsPath
			?? vscode.workspace.workspaceFolders?.[0]?.uri.fsPath
			?? dirname(document.uri.fsPath);
		const cached = services.get(root);
		if (cached) {
			return cached;
		}
		const service = new LintService(root);
		services.set(root, service);
		return service;
	}
	async function lintDocument(document: TextDocument): Promise<void> {
		if (!getSetting("enable", true) || !isSupported(document)) {
			return;
		}
		const text = document.getText();
		if (text.length > MAX_TEXT_LENGTH) {
			return;
		}
		const result = await getService(document).lintText(document.uri.fsPath, text, false);
		diagnostics.set(document.uri, result.problems.map(problem => toDiagnostic(problem)));
	}
	async function buildFix(document: TextDocument): Promise<vscode.TextEdit[]> {
		const text = document.getText();
		if (text.length > MAX_TEXT_LENGTH) {
			return [];
		}
		const result = await getService(document).lintText(document.uri.fsPath, text, true);
		if (!result.fixed) {
			return [];
		}
		return [vscode.TextEdit.replace(fullRange(document), result.content)];
	}
	context.subscriptions.push(diagnostics);
	context.subscriptions.push(vscode.workspace.onDidOpenTextDocument(document => {
		void lintDocument(document);
	}));
	context.subscriptions.push(vscode.workspace.onDidChangeTextDocument(event => {
		if (!isSupported(event.document)) {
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
		const timer = timers.get(key);
		if (timer) {
			clearTimeout(timer);
			timers.delete(key);
		}
	}));
	context.subscriptions.push(vscode.workspace.onWillSaveTextDocument(event => {
		if (!getSetting("fixOnSave", true) || !isSupported(event.document)) {
			return;
		}
		event.waitUntil(buildFix(event.document));
	}));
	context.subscriptions.push(vscode.commands.registerCommand("easy-codelint.fixDocument", async() => {
		const editor = vscode.window.activeTextEditor;
		if (!editor) {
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
	for (const document of vscode.workspace.textDocuments) {
		void lintDocument(document);
	}
}

export { activate };