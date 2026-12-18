import { readFileSync } from "node:fs";
import * as vscode from "vscode";

import type { TrailingOptions, TrailingRegion } from "../utils";
import { findTrailingRegions, getModifiedLineIndexes, trimRegions } from "../utils";

const SECTION = "easy-codelint.trailingSpaces";
const MAX_HIGHLIGHT_LENGTH = 1_000_000;

interface TrailingSettings {
	backgroundColor: string
	borderColor: string
	deleteModifiedLinesOnly: boolean
	enable: boolean
	highlightCurrentLine: boolean
	ignoreLanguages: string[]
	ignoreSchemes: string[]
	includeEmptyLines: boolean
	liveMatching: boolean
	pattern: string
	pluginEnable: boolean
	showStatusBarMessage: boolean
	trimOnSave: boolean
}

function getSetting<T>(key: string, fallback: T): T {
	return vscode.workspace.getConfiguration(SECTION).get<T>(key, fallback);
}

function getStringList(key: string, fallback: string[]): string[] {
	const value = getSetting<unknown>(key, fallback);
	return Array.isArray(value) ? value.filter(item => typeof item === "string") : fallback;
}

function readSettings(): TrailingSettings {
	return {
		backgroundColor: getSetting("backgroundColor", "rgba(255,0,0,0.3)"),
		borderColor: getSetting("borderColor", "rgba(255,100,100,0.15)"),
		deleteModifiedLinesOnly: getSetting("deleteModifiedLinesOnly", false),
		enable: getSetting("enable", true),
		highlightCurrentLine: getSetting("highlightCurrentLine", true),
		ignoreLanguages: getStringList("ignoreLanguages", ["markdown", "mdx"]),
		ignoreSchemes: getStringList("ignoreSchemes", ["output"]),
		includeEmptyLines: getSetting("includeEmptyLines", true),
		liveMatching: getSetting("liveMatching", true),
		pattern: getSetting("pattern", "[ \\t]+"),
		pluginEnable: vscode.workspace.getConfiguration("easy-codelint").get("enable", true),
		showStatusBarMessage: getSetting("showStatusBarMessage", true),
		trimOnSave: getSetting("trimOnSave", true)
	};
}

function createDecoration(settings: TrailingSettings): vscode.TextEditorDecorationType {
	return vscode.window.createTextEditorDecorationType({
		backgroundColor: settings.backgroundColor,
		borderColor: settings.borderColor,
		borderRadius: "3px",
		borderStyle: "solid",
		borderWidth: "1px"
	});
}

function readDiskText(document: vscode.TextDocument): string | null {
	if (document.isUntitled || document.uri.scheme !== "file") {
		return null;
	}
	try {
		return readFileSync(document.uri.fsPath, "utf8");
	} catch {
		return null;
	}
}

class TrailingSpaces {
	private decoration: vscode.TextEditorDecorationType;
	private settings: TrailingSettings;
	constructor() {
		this.settings = readSettings();
		this.decoration = createDecoration(this.settings);
	}
	dispose(): void {
		this.decoration.dispose();
	}
	refresh(): void {
		const settings = readSettings();
		const colorChanged = settings.backgroundColor !== this.settings.backgroundColor || settings.borderColor !== this.settings.borderColor;
		this.settings = settings;
		if (colorChanged) {
			this.decoration.dispose();
			this.decoration = createDecoration(settings);
		}
	}
	get live(): boolean {
		return this.settings.pluginEnable && this.settings.enable && this.settings.liveMatching;
	}
	get showStatusBarMessage(): boolean {
		return this.settings.showStatusBarMessage;
	}
	get skipCurrentLine(): boolean {
		return !this.settings.highlightCurrentLine;
	}
	get options(): TrailingOptions {
		return { includeEmptyLines: this.settings.includeEmptyLines, pattern: this.settings.pattern };
	}
	isIgnored(document: vscode.TextDocument): boolean {
		return this.settings.ignoreLanguages.includes(document.languageId) || this.settings.ignoreSchemes.includes(document.uri.scheme);
	}
	shouldTrimOnSave(document: vscode.TextDocument): boolean {
		return this.settings.pluginEnable && this.settings.enable && this.settings.trimOnSave && !this.isIgnored(document);
	}
	getRegions(document: vscode.TextDocument): TrailingRegion[] {
		if (!this.settings.pluginEnable || !this.settings.enable || this.isIgnored(document)) {
			return [];
		}
		const text = document.getText();
		if (text.length > MAX_HIGHLIGHT_LENGTH) {
			return [];
		}
		return findTrailingRegions(text, this.options);
	}
	highlight(editor: vscode.TextEditor): void {
		const document = editor.document;
		const ranges = this.getRegions(document).map(region => new vscode.Range(document.positionAt(region.start), document.positionAt(region.end)));
		const visible = this.skipCurrentLine ? ranges.filter(range => !this.isCursorLine(editor, range)) : ranges;
		editor.setDecorations(this.decoration, visible);
	}
	highlightVisibleEditors(): void {
		for (const editor of vscode.window.visibleTextEditors) {
			this.highlight(editor);
		}
	}
	trimDocument(document: vscode.TextDocument): string {
		const regions = this.getRegions(document);
		const targets = this.settings.deleteModifiedLinesOnly ? this.filterModified(document, regions) : regions;
		return trimRegions(document.getText(), targets);
	}
	async trim(editor: vscode.TextEditor, modifiedOnly: boolean): Promise<number> {
		const document = editor.document;
		const regions = this.getRegions(document);
		const targets = modifiedOnly || this.settings.deleteModifiedLinesOnly ? this.filterModified(document, regions) : regions;
		if (targets.length === 0) {
			return 0;
		}
		await editor.edit(builder => {
			for (const region of targets) {
				builder.delete(new vscode.Range(document.positionAt(region.start), document.positionAt(region.end)));
			}
		});
		return targets.length;
	}
	private filterModified(document: vscode.TextDocument, regions: TrailingRegion[]): TrailingRegion[] {
		const disk = readDiskText(document);
		if (disk === null) {
			return regions;
		}
		const modified = getModifiedLineIndexes(disk, document.getText());
		return regions.filter(region => modified.has(document.positionAt(region.start).line));
	}
	private isCursorLine(editor: vscode.TextEditor, range: vscode.Range): boolean {
		return editor.selections.some(selection => selection.active.line === range.start.line);
	}
}

export { TrailingSpaces };