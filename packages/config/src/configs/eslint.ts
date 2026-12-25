import type { Linter } from "eslint";
import Eslint from "@eslint/js";
import StylisticPlugin from "@stylistic/eslint-plugin";
import "eslint";
import LoveConfig from "eslint-config-love";
import HtmlPlugin from "eslint-plugin-html";
import PerfectionistPlugin from "eslint-plugin-perfectionist";
import ReactPlugin from "eslint-plugin-react";
import ReactHooksPlugin from "eslint-plugin-react-hooks";
import SortPropertiesPlugin from "eslint-plugin-sort-properties";
import VuePlugin from "eslint-plugin-vue";
import { defineConfig } from "eslint/config";
import Globals from "globals";
import TypescriptEslint from "typescript-eslint";

import { codelintPlugin } from "../rules";

const js: Partial<Linter.RulesRecord> = {
	"handle-callback-err": ["error", "err"],
	"max-lines": ["off"],
	"no-async-promise-executor": ["off"],
	"no-await-in-loop": ["off"],
	"no-console": ["off"],
	"no-new": ["off"],
	"no-plusplus": ["off"],
	"no-sequences": ["off"],
	"prefer-named-capture-group": ["off"],
	"preserve-caught-error": ["off"],
	"require-unicode-regexp": ["off"]
};

const codelint: Partial<Linter.RulesRecord> = {
	"codelint/aggregate-exports": ["error"],
	"codelint/no-blank-lines-in-function": ["error"],
	"codelint/no-comments": ["error"],
	"codelint/sort-exports": ["error"],
	"codelint/sort-imports": ["error"]
};

const ts: Partial<Linter.RulesRecord> = {
	"@typescript-eslint/class-methods-use-this": ["off"],
	"@typescript-eslint/consistent-generic-constructors": ["off"],
	"@typescript-eslint/no-confusing-void-expression": ["off"],
	"@typescript-eslint/no-deprecated": ["off"],
	"@typescript-eslint/no-misused-promises": ["off"],
	"@typescript-eslint/no-unnecessary-condition": ["off"],
	"@typescript-eslint/no-unsafe-argument": ["off"],
	"@typescript-eslint/no-unused-expressions": ["error", { allowShortCircuit: true, allowTernary: true }],
	"@typescript-eslint/strict-boolean-expressions": ["off"],
	"@typescript-eslint/strict-void-return": ["off"],
	"@typescript-eslint/triple-slash-reference": ["off"]
};

const love: Partial<Linter.RulesRecord> = {
	"@typescript-eslint/no-empty-function": ["off"],
	"@typescript-eslint/no-magic-numbers": ["off"],
	"@typescript-eslint/no-unnecessary-type-parameters": ["off"],
	"@typescript-eslint/no-unsafe-assignment": ["off"],
	"@typescript-eslint/no-unsafe-call": ["off"],
	"@typescript-eslint/no-unsafe-enum-assignment": ["off"],
	"@typescript-eslint/no-unsafe-member-access": ["off"],
	"@typescript-eslint/no-unsafe-return": ["off"],
	"@typescript-eslint/no-unsafe-type-assertion": ["off"],
	"@typescript-eslint/prefer-destructuring": ["off"],
	"@typescript-eslint/use-unknown-in-catch-callback-variable": ["off"],
	"complexity": ["off"],
	"eslint-comments/no-unlimited-disable": ["off"],
	"eslint-comments/require-description": ["off"],
	"guard-for-in": ["off"],
	"max-depth": ["off"],
	"max-nested-callbacks": ["off"],
	"promise/avoid-new": ["off"]
};

const react: Partial<Linter.RulesRecord> = {
	"react/prop-types": ["off"],
	"react/react-in-jsx-scope": ["off"],
	"react-hooks/exhaustive-deps": ["warn"],
	"react-hooks/rules-of-hooks": ["error"]
};

const vue: Partial<Linter.RulesRecord> = {
	"sort-keys": ["off"],
	"vue/block-order": ["error", { order: ["template", "style[scoped]", "style:not([scoped])", "script"] }],
	"vue/component-definition-name-casing": ["error", "kebab-case"],
	"vue/html-indent": ["error", "tab"],
	"vue/html-self-closing": ["off"],
	"vue/max-attributes-per-line": ["error", { multiline: 1, singleline: 3 }],
	"vue/multi-word-component-names": ["off"],
	"vue/mustache-interpolation-spacing": ["error", "never"],
	"vue/singleline-html-element-content-newline": ["off"],
	"vue/sort-keys": ["error", "asc", { ignoreGrandchildrenOf: ["components", "computed", "directives", "filters", "inject", "name", "props", "watch"], natural: true }]
};

const community: Partial<Linter.RulesRecord> = {
	"@eslint-community/eslint-comments/require-description": ["off"]
};

const stylistic: Partial<Linter.RulesRecord> = {
	"@stylistic/arrow-parens": ["error", "as-needed"],
	"@stylistic/arrow-spacing": ["error"],
	"@stylistic/block-spacing": ["error"],
	"@stylistic/brace-style": ["error"],
	"@stylistic/comma-dangle": ["error"],
	"@stylistic/comma-spacing": ["error"],
	"@stylistic/comma-style": ["error"],
	"@stylistic/computed-property-spacing": ["error"],
	"@stylistic/curly-newline": ["error"],
	"@stylistic/dot-location": ["error", "property"],
	"@stylistic/eol-last": ["error", "never"],
	"@stylistic/function-call-spacing": ["error"],
	"@stylistic/generator-star-spacing": ["error"],
	"@stylistic/implicit-arrow-linebreak": ["error"],
	"@stylistic/indent": ["error", "tab"],
	"@stylistic/indent-binary-ops": ["error", "tab"],
	"@stylistic/jsx-child-element-spacing": ["off"],
	"@stylistic/jsx-closing-bracket-location": ["error"],
	"@stylistic/jsx-closing-tag-location": ["off"],
	"@stylistic/jsx-curly-brace-presence": ["error", { children: "never", propElementValues: "always", props: "never" }],
	"@stylistic/jsx-curly-newline": ["error"],
	"@stylistic/jsx-curly-spacing": ["error", { children: true }],
	"@stylistic/jsx-equals-spacing": ["error"],
	"@stylistic/jsx-first-prop-new-line": ["error"],
	"@stylistic/jsx-function-call-newline": ["error"],
	"@stylistic/jsx-indent-props": ["error", "tab"],
	"@stylistic/jsx-max-props-per-line": ["error", { maximum: { multi: 10, single: 10 } }],
	"@stylistic/jsx-newline": ["error", { prevent: true }],
	"@stylistic/jsx-one-expression-per-line": ["off"],
	"@stylistic/jsx-pascal-case": ["error", { allowNamespace: true }],
	"@stylistic/jsx-quotes": ["error"],
	"@stylistic/jsx-self-closing-comp": ["error", { html: false }],
	"@stylistic/jsx-tag-spacing": ["error", { beforeClosing: "never" }],
	"@stylistic/jsx-wrap-multilines": ["off"],
	"@stylistic/key-spacing": ["error"],
	"@stylistic/keyword-spacing": ["error"],
	"@stylistic/line-comment-position": ["off"],
	"@stylistic/linebreak-style": ["error"],
	"@stylistic/lines-around-comment": ["error", { afterHashbangComment: false, afterLineComment: false, beforeLineComment: false }],
	"@stylistic/lines-between-class-members": ["error", "never"],
	"@stylistic/list-style": ["error", {
		overrides: {
			"()": {
				singleLine: { spacing: "never" }
			},
			"<>": {
				singleLine: { spacing: "never" }
			},
			"[]": {
				singleLine: { spacing: "never" }
			},
			"{}": {
				singleLine: { spacing: "always" }
			}
		}
	}],
	"@stylistic/max-len": ["error", { code: 200, ignoreComments: true, ignoreRegExpLiterals: true, ignoreStrings: true, ignoreTemplateLiterals: true, ignoreTrailingComments: true, ignoreUrls: true }],
	"@stylistic/max-statements-per-line": ["error"],
	"@stylistic/member-delimiter-style": ["error", { multiline: { delimiter: "none", requireLast: false }, singleline: { requireLast: false } }],
	"@stylistic/multiline-comment-style": ["off"],
	"@stylistic/multiline-ternary": ["off"],
	"@stylistic/new-parens": ["error"],
	"@stylistic/newline-per-chained-call": ["error"],
	"@stylistic/no-confusing-arrow": ["off"],
	"@stylistic/no-extra-parens": ["error", "all", { ignoreJSX: "multi-line" }],
	"@stylistic/no-extra-semi": ["error"],
	"@stylistic/no-floating-decimal": ["error"],
	"@stylistic/no-mixed-operators": ["off"],
	"@stylistic/no-mixed-spaces-and-tabs": ["error"],
	"@stylistic/no-multi-spaces": ["error"],
	"@stylistic/no-multiple-empty-lines": ["error", { max: 1, maxBOF: 0, maxEOF: 0 }],
	"@stylistic/no-tabs": ["off"],
	"@stylistic/no-trailing-spaces": ["error"],
	"@stylistic/no-whitespace-before-property": ["error"],
	"@stylistic/nonblock-statement-body-position": ["error"],
	"@stylistic/one-var-declaration-per-line": ["error"],
	"@stylistic/operator-linebreak": ["error", "before"],
	"@stylistic/padded-blocks": ["error", "never"],
	"@stylistic/padding-line-between-statements": ["off"],
	"@stylistic/quote-props": ["error", "consistent"],
	"@stylistic/quotes": ["error"],
	"@stylistic/rest-spread-spacing": ["error"],
	"@stylistic/semi": ["error"],
	"@stylistic/semi-spacing": ["error"],
	"@stylistic/semi-style": ["error"],
	"@stylistic/space-before-blocks": ["error"],
	"@stylistic/space-before-function-paren": ["error", "never"],
	"@stylistic/space-in-parens": ["error"],
	"@stylistic/space-infix-ops": ["error"],
	"@stylistic/space-unary-ops": ["error"],
	"@stylistic/spaced-comment": ["error"],
	"@stylistic/switch-colon-spacing": ["error"],
	"@stylistic/template-curly-spacing": ["error"],
	"@stylistic/template-tag-spacing": ["error"],
	"@stylistic/type-annotation-spacing": ["error"],
	"@stylistic/type-generic-spacing": ["error"],
	"@stylistic/type-named-tuple-spacing": ["error"],
	"@stylistic/wrap-iife": ["error", "inside"],
	"@stylistic/wrap-regex": ["off"],
	"@stylistic/yield-star-spacing": ["error"]
};

const perfectionist: Partial<Linter.RulesRecord> = {
	"perfectionist/sort-jsx-props": ["error", {
		customGroups: [
			{ elementNamePattern: "^on.+", groupName: "callback" },
			{ elementNamePattern: ["^children$", "^dangerouslySetInnerHTML$", "^key$", "^ref$"], groupName: "reserved" }
		],
		groups: ["reserved", "unknown", "shorthand-prop", "callback"],
		ignoreCase: true,
		order: "asc",
		type: "alphabetical"
	}]
};

const sortProperties: Partial<Linter.RulesRecord> = {
	"sort-properties/sort-interface": ["warn"],
	"sort-properties/sort-object-destructing": ["warn"],
	"sort-properties/sort-object-expression": ["warn"],
	"sort-properties/sort-type-literal": ["warn"]
};

const jsRules: Partial<Linter.RulesRecord> = { ...codelint, ...js, ...ts, ...love, ...community, ...stylistic, ...perfectionist, ...sortProperties };
const reactRules: Partial<Linter.RulesRecord> = { ...codelint, ...js, ...ts, ...love, ...community, ...react, ...stylistic, ...perfectionist, ...sortProperties };
const vueRules: Partial<Linter.RulesRecord> = { ...codelint, ...js, ...ts, ...love, ...community, ...vue, ...stylistic, ...perfectionist, ...sortProperties };

const {
	browser,
	commonjs,
	es3,
	es5,
	es2015,
	es2016,
	es2017,
	es2018,
	es2019,
	es2020,
	es2021,
	es2022,
	es2023,
	es2024,
	es2025,
	es2026,
	jest,
	jquery,
	node,
	serviceworker,
	worker
} = Globals;

const eslintConfig = defineConfig({
	extends: [
		Eslint.configs.recommended,
		TypescriptEslint.configs.recommended,
		LoveConfig as Linter.Config
	],
	ignores: [
		"**/dist",
		"**/node_modules"
	],
	languageOptions: {
		ecmaVersion: "latest",
		globals: {
			...browser,
			...commonjs,
			...es3,
			...es5,
			...es2015,
			...es2016,
			...es2017,
			...es2018,
			...es2019,
			...es2020,
			...es2021,
			...es2022,
			...es2023,
			...es2024,
			...es2025,
			...es2026,
			...jest,
			...jquery,
			...node,
			...serviceworker,
			...worker
		},
		sourceType: "module"
	},
	linterOptions: {
		reportUnusedDisableDirectives: "error"
	},
	name: "common",
	plugins: {
		"@stylistic": StylisticPlugin,
		"codelint": codelintPlugin,
		"perfectionist": PerfectionistPlugin,
		"sort-properties": SortPropertiesPlugin
	}
}, {
	files: ["**/*.{js,cjs,mjs,ts,cts,mts}", "**/*.{JS,CJS,MJS,TS,CTS,MTS}"],
	name: "js and ts",
	rules: jsRules
}, {
	files: ["**/*.html", "**/*.HTML"],
	languageOptions: {
		parserOptions: {
			extraFileExtensions: [".html"]
		}
	},
	name: "html",
	plugins: {
		html: HtmlPlugin
	},
	rules: {
		...jsRules,
		"@stylistic/eol-last": ["off"]
	}
}, {
	extends: [
		ReactPlugin.configs.flat.recommended,
		ReactHooksPlugin.configs.flat.recommended
	],
	files: ["**/*.{jsx,cjsx,mjsx,tsx,ctsx,mtsx}", "**/*.{JSX,CJSX,MJSX,TSX,CTSX,MTSX}"],
	languageOptions: {
		parserOptions: {
			ecmaFeatures: { jsx: true }
		}
	},
	name: "react",
	rules: reactRules,
	settings: {
		react: { version: "19.0" }
	}
}, {
	extends: [
		VuePlugin.configs["flat/recommended"]
	],
	files: ["**/*.vue", "**/*.VUE"],
	languageOptions: {
		parserOptions: {
			extraFileExtensions: [".vue"],
			parser: TypescriptEslint.parser
		}
	},
	name: "vue",
	rules: vueRules
}, {
	files: ["**/*.{js,cjs,mjs,jsx,cjsx,mjsx}", "**/*.{JS,CJS,MJS,JSX,CJSX,MJSX}"],
	name: "js only",
	rules: {
		"@typescript-eslint/explicit-function-return-type": ["off"],
		"@typescript-eslint/no-require-imports": ["off"]
	}
});

export default eslintConfig;