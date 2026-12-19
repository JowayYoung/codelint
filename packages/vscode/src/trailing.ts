import type { TrailingRegion } from "@codelint/api";
import { findTrailingRegions, trimRegions } from "@codelint/api";
import * as vscode from "vscode";

const MAX_HIGHLIGHT_LENGTH = 1_000_000;
const IGNORE_LANGUAGES = ["markdown", "mdx"];
const IGNORE_SCHEMES = ["output"];

function createDecoration(): vscode.TextEditorDecorationType {
	return vscode.window.createTextEditorDecorationType({
		backgroundColor: "rgba(255,0,0,0.3)",
		borderColor: "rgba(255,100,100,0.15)",
		borderRadius: "3px",
		borderStyle: "solid",
		borderWidth: "1px"
	});
}

class TrailingSpaces {
	private decoration: vscode.TextEditorDecorationType;
	constructor() {
		this.decoration = createDecoration();
	}
	dispose(): void {
		this.decoration.dispose();
	}
	get pluginEnable(): boolean {
		return vscode.workspace.getConfiguration("codelint").get("enable", true);
	}
	get live(): boolean {
		return this.pluginEnable;
	}
	isIgnored(document: vscode.TextDocument): boolean {
		return IGNORE_LANGUAGES.includes(document.languageId) || IGNORE_SCHEMES.includes(document.uri.scheme);
	}
	shouldTrimOnSave(document: vscode.TextDocument): boolean {
		return this.pluginEnable && !this.isIgnored(document);
	}
	getRegions(document: vscode.TextDocument): TrailingRegion[] {
		if (!this.pluginEnable || this.isIgnored(document)) {
			return [];
		}
		const text = document.getText();
		if (text.length > MAX_HIGHLIGHT_LENGTH) {
			return [];
		}
		return findTrailingRegions(text, { includeEmptyLines: true, pattern: "[ \\t]+" });
	}
	highlight(editor: vscode.TextEditor): void {
		const document = editor.document;
		const ranges = this.getRegions(document).map(region => new vscode.Range(document.positionAt(region.start), document.positionAt(region.end)));
		editor.setDecorations(this.decoration, ranges);
	}
	highlightVisibleEditors(): void {
		for (const editor of vscode.window.visibleTextEditors) {
			this.highlight(editor);
		}
	}
	trimDocument(document: vscode.TextDocument): string {
		return trimRegions(document.getText(), this.getRegions(document));
	}
}

export { TrailingSpaces };