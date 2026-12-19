import type { Rule } from "eslint";
import type { BlockStatement } from "estree";

const BLANK_LINE_PATTERN = /\r?\n[ \t]*\r?\n/;
const COLLAPSE_PATTERN = /(\r?\n)[ \t]*(?:\r?\n)+/g;

export const noBlankLinesInFunctionRule: Rule.RuleModule = {
	meta: {
		docs: {
			description: "禁止函数体内出现空行"
		},
		fixable: "code",
		messages: {
			blankLine: "函数体内不允许出现空行"
		},
		schema: [],
		type: "layout"
	},
	create(context) {
		const sourceCode = context.sourceCode;
		const reported = new Set<string>();
		function checkBody(body: BlockStatement): void {
			const tokens = sourceCode.getTokens(body, { includeComments: true });
			for (let index = 0; index < tokens.length - 1; index += 1) {
				const gapStart = sourceCode.getRange(tokens[index])[1];
				const gapEnd = sourceCode.getRange(tokens[index + 1])[0];
				const gap = sourceCode.text.slice(gapStart, gapEnd);
				if (!BLANK_LINE_PATTERN.test(gap)) {
					continue;
				}
				const key = `${gapStart}:${gapEnd}`;
				if (reported.has(key)) {
					continue;
				}
				reported.add(key);
				const updated = gap.replace(COLLAPSE_PATTERN, "$1");
				context.report({
					loc: sourceCode.getLocFromIndex(gapStart),
					messageId: "blankLine",
					fix: fixer => fixer.replaceTextRange([gapStart, gapEnd], updated)
				});
			}
		}
		return {
			ArrowFunctionExpression(node) {
				if (node.body.type === "BlockStatement") {
					checkBody(node.body);
				}
			},
			FunctionDeclaration(node) {
				if (node.body !== null && node.body !== undefined) {
					checkBody(node.body);
				}
			},
			FunctionExpression(node) {
				if (node.body !== null && node.body !== undefined) {
					checkBody(node.body);
				}
			}
		};
	}
};