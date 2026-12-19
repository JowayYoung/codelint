import type { TrailingRegion } from "@codelint/api/light";
import { findTrailingRegions, trimRegions } from "@codelint/api/light";
import * as vscode from "vscode";

const MAX_HIGHLIGHT_LENGTH = 1_000_000;
const IGNORE_LANGUAGES = ["markdown", "mdx"];
const IGNORE_SCHEMES = ["output"];
const HIGHLIGHT_DELAY = 150;

function createDecoration(): vscode.TextEditorDecorationType {
	return vscode.window.createTextEditorDecorationType({
		backgroundColor: "rgba(255,0,0,0.3)",
		borderColor: "rgba(255,100,100,0.15)",
		borderRadius: "3px",
		borderStyle: "solid",
		borderWidth: "1px"
	});
}

function toSignature(regions: TrailingRegion[]): string {
	return regions.map(region => `${region.start}:${region.end}`).join(",");
}

class TrailingSpaces {
	private applied = new WeakMap<vscode.TextEditor, string>();
	private decoration: vscode.TextEditorDecorationType;
	private timer: ReturnType<typeof setTimeout> | null = null;
	constructor() {
		this.decoration = createDecoration();
	}
	dispose(): void {
		this.cancel();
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
	cancel(): void {
		if (this.timer) {
			clearTimeout(this.timer);
			this.timer = null;
		}
	}
	scheduleHighlight(): void {
		this.cancel();
		this.timer = setTimeout(() => {
			this.timer = null;
			this.highlightVisibleEditors();
		}, HIGHLIGHT_DELAY);
	}
	highlight(editor: vscode.TextEditor): void {
		const document = editor.document;
		const regions = this.getRegions(document);
		const signature = toSignature(regions);
		if (this.applied.get(editor) === signature) {
			return;
		}
		this.applied.set(editor, signature);
		const ranges = regions.map(region => new vscode.Range(document.positionAt(region.start), document.positionAt(region.end)));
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