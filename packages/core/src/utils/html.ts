import { closesParagraph, impliedClose, optionalEndTags, rawTextElements, voidElements } from "@yangzw/codelint-config";

const VOID_SET = new Set(voidElements);
const RAW_TEXT_SET = new Set(rawTextElements);
const CLOSES_PARAGRAPH = new Set(closesParagraph);
const OPTIONAL_END_TAGS = new Set(optionalEndTags);
const PRESERVE_ELEMENTS = new Set(["pre", "textarea"]);
const INLINE_ELEMENTS = new Set([
	"a",
	"abbr",
	"area",
	"audio",
	"b",
	"bdi",
	"bdo",
	"br",
	"button",
	"canvas",
	"cite",
	"code",
	"data",
	"del",
	"dfn",
	"em",
	"embed",
	"i",
	"iframe",
	"img",
	"input",
	"ins",
	"kbd",
	"label",
	"map",
	"mark",
	"meter",
	"object",
	"output",
	"picture",
	"progress",
	"q",
	"ruby",
	"s",
	"samp",
	"select",
	"small",
	"source",
	"span",
	"strong",
	"sub",
	"sup",
	"textarea",
	"time",
	"track",
	"u",
	"var",
	"video",
	"wbr"
]);

type HtmlTokenKind = "close" | "comment" | "declaration" | "element" | "open" | "raw" | "text";

interface HtmlToken {
	kind: HtmlTokenKind
	name: string
	start: number
	text: string
}

interface HtmlNode {
	children: HtmlNode[]
	closeText: string
	contentStart: number
	inner: string
	kind: HtmlTokenKind
	name: string
	openText: string
	start: number
}

interface HtmlPosition {
	column: number
	line: number
}

interface HtmlError {
	column: number
	line: number
	message: string
	name: string
	rule: string
}

interface HtmlTree {
	errors: HtmlError[]
	root: HtmlNode
}

interface HtmlFormatResult {
	content: string
	errors: HtmlError[]
}

function isTagNameStart(char: string | undefined): boolean {
	return char !== undefined && /[a-zA-Z]/.test(char);
}

function readTagName(text: string, index: number): string {
	const match = /^[a-zA-Z][^\s/>]*/.exec(text.slice(index));
	return match ? match[0].toLowerCase() : "";
}

function findTagEnd(text: string, index: number): number {
	let quote = "";
	for (let cursor = index; cursor < text.length; cursor++) {
		const char = text[cursor];
		if (quote !== "") {
			if (char === quote) {
				quote = "";
			}
			continue;
		}
		if (char === "\"" || char === "'") {
			quote = char;
			continue;
		}
		if (char === ">") {
			return cursor;
		}
	}
	return -1;
}

function findRawTextEnd(lower: string, from: number, name: string): number {
	const needle = `</${name}`;
	let index = lower.indexOf(needle, from);
	while (index !== -1) {
		const after = lower[index + needle.length];
		if (after === undefined || after === ">" || after === "/" || /\s/.test(after)) {
			return index;
		}
		index = lower.indexOf(needle, index + 1);
	}
	return lower.length;
}

function scanHtml(text: string, lower: string): HtmlToken[] {
	const tokens: HtmlToken[] = [];
	let index = 0;
	let textStart = 0;
	const pushText = (end: number): void => {
		if (end > textStart) {
			tokens.push({ kind: "text", name: "", start: textStart, text: text.slice(textStart, end) });
		}
	};
	while (index < text.length) {
		if (text[index] !== "<") {
			index++;
			continue;
		}
		const next = text[index + 1];
		if (next === "!" && text.startsWith("<!--", index)) {
			pushText(index);
			const close = text.indexOf("-->", index + 4);
			const stop = close === -1 ? text.length : close + 3;
			tokens.push({ kind: "comment", name: "", start: index, text: text.slice(index, stop) });
			index = stop;
			textStart = stop;
			continue;
		}
		if (next === "!" || next === "?") {
			pushText(index);
			const close = text.indexOf(">", index);
			const stop = close === -1 ? text.length : close + 1;
			tokens.push({ kind: "declaration", name: "", start: index, text: text.slice(index, stop) });
			index = stop;
			textStart = stop;
			continue;
		}
		if (next === "/") {
			pushText(index);
			const name = readTagName(text, index + 2);
			const close = findTagEnd(text, index);
			const stop = close === -1 ? text.length : close + 1;
			tokens.push({ kind: "close", name, start: index, text: text.slice(index, stop) });
			index = stop;
			textStart = stop;
			continue;
		}
		if (isTagNameStart(next)) {
			pushText(index);
			const name = readTagName(text, index + 1);
			const close = findTagEnd(text, index);
			const stop = close === -1 ? text.length : close + 1;
			const raw = text.slice(index, stop);
			tokens.push({ kind: "open", name, start: index, text: raw });
			index = stop;
			textStart = stop;
			if (RAW_TEXT_SET.has(name) && !raw.endsWith("/>")) {
				const rawEnd = findRawTextEnd(lower, index, name);
				if (rawEnd > index) {
					tokens.push({ kind: "raw", name, start: index, text: text.slice(index, rawEnd) });
				}
				index = rawEnd;
				textStart = rawEnd;
			}
			continue;
		}
		index++;
	}
	pushText(text.length);
	return tokens;
}

function createOffsetToPosition(text: string): (offset: number) => HtmlPosition {
	const starts = [0];
	for (let index = 0; index < text.length; index++) {
		if (text[index] === "\n") {
			starts.push(index + 1);
		}
	}
	return (offset: number): HtmlPosition => {
		let low = 0;
		let high = starts.length - 1;
		while (low < high) {
			const mid = Math.floor((low + high + 1) / 2);
			if (starts[mid] <= offset) {
				low = mid;
			} else {
				high = mid - 1;
			}
		}
		return {
			column: offset - starts[low] + 1,
			line: low + 1
		};
	};
}

function commonIndent(lines: string[]): string {
	let base: string | null = null;
	for (const line of lines) {
		if (line.trim() === "") {
			continue;
		}
		const match = /^[ \t]*/.exec(line);
		const indent = match ? match[0] : "";
		if (base === null) {
			base = indent;
			continue;
		}
		let cursor = 0;
		while (cursor < base.length && cursor < indent.length && base[cursor] === indent[cursor]) {
			cursor++;
		}
		base = base.slice(0, cursor);
	}
	return base ?? "";
}

function reindentRaw(raw: string, depth: number): string[] {
	const lines = raw.split("\n");
	const base = commonIndent(lines);
	const target = "\t".repeat(depth);
	const first = lines.findIndex(line => line.trim() !== "");
	if (first === -1) {
		return [];
	}
	let last = lines.length - 1;
	while (last > first && lines[last].trim() === "") {
		last--;
	}
	const result: string[] = [];
	for (let index = first; index <= last; index++) {
		const line = lines[index];
		if (line.trim() === "") {
			result.push("");
			continue;
		}
		result.push(target + line.slice(base.length));
	}
	return result;
}

function normalizeText(text: string): string {
	return text.replace(/\s+/g, " ");
}

function renderInline(nodes: HtmlNode[]): string {
	let out = "";
	for (const node of nodes) {
		if (node.kind === "text") {
			out += normalizeText(node.openText);
			continue;
		}
		if (node.kind === "element") {
			if (PRESERVE_ELEMENTS.has(node.name)) {
				out += node.openText + node.inner + node.closeText;
				continue;
			}
			const raw = node.children.find(child => child.kind === "raw");
			if (raw) {
				out += node.openText + raw.openText + node.closeText;
				continue;
			}
			out += node.openText + renderInline(node.children) + node.closeText;
			continue;
		}
		out += node.openText;
	}
	return out;
}

function renderRawElement(node: HtmlNode, depth: number, out: string[]): void {
	const raw = node.children.find(child => child.kind === "raw");
	const content = raw?.openText ?? "";
	const indent = "\t".repeat(depth);
	if (!content.includes("\n")) {
		out.push(indent + node.openText + content + node.closeText);
		return;
	}
	out.push(indent + node.openText);
	out.push(...reindentRaw(content, depth + 1));
	out.push(indent + node.closeText);
}

function isInlineChild(node: HtmlNode): boolean {
	if (node.kind === "text" || node.kind === "comment") {
		return true;
	}
	return node.kind === "element" && INLINE_ELEMENTS.has(node.name);
}

function renderElement(node: HtmlNode, depth: number, out: string[]): void {
	const indent = "\t".repeat(depth);
	if (PRESERVE_ELEMENTS.has(node.name)) {
		out.push(indent + node.openText + node.inner + node.closeText);
		return;
	}
	if (node.children.some(child => child.kind === "raw")) {
		renderRawElement(node, depth, out);
		return;
	}
	const hasElement = node.children.some(child => child.kind === "element");
	if (!hasElement) {
		const content = renderInline(node.children).trim();
		out.push(indent + node.openText + content + node.closeText);
		return;
	}
	out.push(indent + node.openText);
	if (node.closeText === "") {
		return;
	}
	const hasBlockElement = node.children.some(child => child.kind === "element" && !INLINE_ELEMENTS.has(child.name));
	if (hasBlockElement) {
		renderChildren(node.children, depth + 1, out);
	} else {
		const content = renderInline(node.children).trim();
		if (content !== "") {
			out.push(`${"\t".repeat(depth + 1)}${content}`);
		}
	}
	out.push(indent + node.closeText);
}

function renderChildren(children: HtmlNode[], depth: number, out: string[]): void {
	const indent = "\t".repeat(depth);
	let run: HtmlNode[] = [];
	const flushRun = (): void => {
		if (run.length === 0) {
			return;
		}
		const content = renderInline(run).trim();
		run = [];
		if (content !== "") {
			out.push(indent + content);
		}
	};
	for (const child of children) {
		if (isInlineChild(child)) {
			run.push(child);
			continue;
		}
		flushRun();
		if (child.kind === "element") {
			renderElement(child, depth, out);
			continue;
		}
		if (child.kind === "comment" || child.kind === "declaration") {
			out.push(indent + child.openText);
		}
	}
	flushRun();
}

function buildTree(text: string): HtmlTree {
	const errors: HtmlError[] = [];
	const offsetToPosition = createOffsetToPosition(text);
	const root: HtmlNode = { children: [], closeText: "", contentStart: 0, inner: "", kind: "element", name: "#root", openText: "", start: 0 };
	const stack: HtmlNode[] = [root];
	const current = (): HtmlNode => stack[stack.length - 1];
	const popImplicit = (): void => {
		const node = stack.pop();
		if (!node) {
			return;
		}
		node.closeText = `</${node.name}>`;
	};
	for (const token of scanHtml(text, text.toLowerCase())) {
		if (token.kind === "text" || token.kind === "comment" || token.kind === "declaration" || token.kind === "raw") {
			current().children.push({
				children: [],
				closeText: "",
				contentStart: token.start,
				inner: "",
				kind: token.kind,
				name: token.name,
				openText: token.text,
				start: token.start
			});
			continue;
		}
		if (token.kind === "close") {
			if (VOID_SET.has(token.name)) {
				const position = offsetToPosition(token.start);
				errors.push({
					column: position.column,
					line: position.line,
					message: `空元素 <${token.name}> 不允许结束标签`,
					name: token.name,
					rule: "unexpected-close-tag"
				});
				continue;
			}
			let index = -1;
			for (let cursor = stack.length - 1; cursor > 0; cursor--) {
				if (stack[cursor].name === token.name) {
					index = cursor;
					break;
				}
			}
			if (index === -1) {
				const position = offsetToPosition(token.start);
				errors.push({
					column: position.column,
					line: position.line,
					message: `标签 </${token.name}> 没有对应的开始标签`,
					name: token.name,
					rule: "unexpected-close-tag"
				});
				continue;
			}
			for (let cursor = stack.length - 1; cursor > index; cursor--) {
				const implicit = stack[cursor];
				implicit.closeText = `</${implicit.name}>`;
				if (OPTIONAL_END_TAGS.has(implicit.name)) {
					continue;
				}
				const position = offsetToPosition(implicit.start);
				errors.push({
					column: position.column,
					line: position.line,
					message: `标签 <${implicit.name}> 未闭合`,
					name: implicit.name,
					rule: "unclosed-tag"
				});
			}
			stack[index].closeText = token.text;
			stack[index].inner = text.slice(stack[index].contentStart, token.start);
			stack.length = index;
			continue;
		}
		const name = token.name;
		if (CLOSES_PARAGRAPH.has(name)) {
			let paragraphIndex = -1;
			for (let cursor = stack.length - 1; cursor > 0; cursor--) {
				const stackName = stack[cursor].name;
				if (stackName === "p") {
					paragraphIndex = cursor;
					break;
				}
				if (!INLINE_ELEMENTS.has(stackName)) {
					break;
				}
			}
			if (paragraphIndex !== -1) {
				while (stack.length > paragraphIndex) {
					popImplicit();
				}
			}
		}
		const closes = impliedClose[name];
		if (closes) {
			while (stack.length > 1 && closes.includes(current().name)) {
				popImplicit();
			}
		}
		const node: HtmlNode = {
			children: [],
			closeText: "",
			contentStart: token.start + token.text.length,
			inner: "",
			kind: "element",
			name,
			openText: token.text,
			start: token.start
		};
		current().children.push(node);
		if (!VOID_SET.has(name) && !token.text.endsWith("/>")) {
			stack.push(node);
		}
	}
	while (stack.length > 1) {
		const node = stack.pop();
		if (!node) {
			break;
		}
		if (OPTIONAL_END_TAGS.has(node.name)) {
			node.closeText = `</${node.name}>`;
			continue;
		}
		const position = offsetToPosition(node.start);
		errors.push({
			column: position.column,
			line: position.line,
			message: `标签 <${node.name}> 未闭合`,
			name: node.name,
			rule: "unclosed-tag"
		});
	}
	return { errors, root };
}

function formatHtml(text: string): HtmlFormatResult {
	const { errors, root } = buildTree(text);
	const out: string[] = [];
	renderChildren(root.children, 0, out);
	return { content: out.join("\n"), errors };
}

export type { HtmlError, HtmlFormatResult };
export { formatHtml };