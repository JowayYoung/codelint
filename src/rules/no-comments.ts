import type { Rule } from "eslint";

function isHorizontalSpace(char: string): boolean {
	return char === " " || char === "\t";
}

export const noCommentsRule: Rule.RuleModule = {
	meta: {
		docs: {
			description: "禁止代码中出现注释，保留三斜线指令与 hashbang"
		},
		fixable: "code",
		messages: {
			comment: "不允许出现注释"
		},
		schema: [],
		type: "layout"
	},
	create(context) {
		const sourceCode = context.sourceCode;
		const text = sourceCode.text;
		return {
			Program() {
				for (const comment of sourceCode.getAllComments()) {
					if ((comment.type as string) === "Shebang") {
						continue;
					}
					const [commentStart, commentEnd] = sourceCode.getRange(comment);
					const raw = text.slice(commentStart, commentEnd);
					if (comment.type === "Line" && raw.startsWith("///")) {
						continue;
					}
					const lineStart = text.lastIndexOf("\n", commentStart - 1) + 1;
					const firstLineEndIndex = text.indexOf("\n", commentEnd);
					const firstLineEnd = firstLineEndIndex === -1 ? text.length : firstLineEndIndex;
					const before = text.slice(lineStart, commentStart);
					const after = text.slice(commentEnd, firstLineEnd);
					const standalone = before.trim() === "" && after.trim() === "";
					if (standalone) {
						let start = lineStart;
						const end = firstLineEndIndex === -1 ? text.length : firstLineEndIndex + 1;
						if (end === text.length && lineStart > 0) {
							start = lineStart - 1;
						}
						context.report({
							loc: sourceCode.getLoc(comment),
							messageId: "comment",
							fix: fixer => fixer.removeRange([start, end])
						});
						continue;
					}
					let start = commentStart;
					let end = commentEnd;
					if (before.trim() === "") {
						while (end < firstLineEnd && isHorizontalSpace(text[end])) {
							end += 1;
						}
					} else {
						while (start > lineStart && isHorizontalSpace(text[start - 1])) {
							start -= 1;
						}
					}
					if (after.trim() === "") {
						while (end < firstLineEnd && isHorizontalSpace(text[end])) {
							end += 1;
						}
					} else if (before.trim() !== "") {
						const previous = text[start - 1];
						if (previous === "(" || previous === "[" || previous === "{") {
							while (end < firstLineEnd && isHorizontalSpace(text[end])) {
								end += 1;
							}
						}
					}
					context.report({
						loc: sourceCode.getLoc(comment),
						messageId: "comment",
						fix: fixer => fixer.removeRange([start, end])
					});
				}
			}
		};
	}
};