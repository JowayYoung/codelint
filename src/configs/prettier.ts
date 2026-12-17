import type { Options } from "prettier";

const prettierConfig: Options = {
	arrowParens: "avoid",
	printWidth: Infinity,
	quoteProps: "preserve",
	semi: true,
	singleQuote: false,
	tabWidth: 4,
	trailingComma: "none",
	useTabs: true
};

export default prettierConfig;