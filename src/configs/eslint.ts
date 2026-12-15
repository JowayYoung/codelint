import type { Linter } from "eslint";
import Eslint from "@eslint/js";
import StylisticPlugin from "@stylistic/eslint-plugin";
import { defineConfig } from "eslint/config";
import LoveConfig from "eslint-config-love";
import HtmlPlugin from "eslint-plugin-html";
import PerfectionistPlugin from "eslint-plugin-perfectionist";
import ReactPlugin from "eslint-plugin-react";
import ReactHooksPlugin from "eslint-plugin-react-hooks";
import SortPropertiesPlugin from "eslint-plugin-sort-properties";
import VuePlugin from "eslint-plugin-vue";
import Globals from "globals";
import TypescriptEslint from "typescript-eslint";

const js: Partial<Linter.RulesRecord> = { // https://eslint.org/docs/latest/rules
	"handle-callback-err": ["error", "err"], // 回调函数中使用 err
	"max-lines": ["off"], // 内容最大行数
	"no-async-promise-executor": ["off"], // 禁止 Promise 参数使用 async 函数
	"no-await-in-loop": ["off"], // 禁止在循环中使用 await
	"no-console": ["off"], // 禁止 console 函数
	"no-new": ["off"], // 禁止单独出现 new 函数
	"no-plusplus": ["off"], // 禁止使用 ++ 或 --
	"no-sequences": ["off"], // 禁止逗号表达式
	"prefer-named-capture-group": ["off"], // 首选命名捕获组
	"preserve-caught-error": ["off"], // 保留 catch 错误
	"require-unicode-regexp": ["off"] // 需要 Unicode 正则表达式
};

const ts: Partial<Linter.RulesRecord> = { // https://typescript-eslint.io/rules
	"@typescript-eslint/class-methods-use-this": ["off"], // 强制类方法使用 this
	"@typescript-eslint/consistent-generic-constructors": ["off"], // 强制泛型参数写在类型注解或构造函数名上保持一致
	"@typescript-eslint/no-confusing-void-expression": ["off"], // 禁止不合理的 void 表达式
	"@typescript-eslint/no-deprecated": ["off"], // 禁止使用已标记 @deprecated 的代码
	"@typescript-eslint/no-misused-promises": ["off"], // 禁止在不期望 Promise 的位置使用 Promise
	"@typescript-eslint/no-unnecessary-condition": ["off"], // 禁止恒真或恒假的条件
	"@typescript-eslint/no-unsafe-argument": ["off"], // 禁止传递不安全的参数
	"@typescript-eslint/no-unused-expressions": ["error", { allowShortCircuit: true, allowTernary: true }], // 禁止不必要的表达式
	"@typescript-eslint/strict-boolean-expressions": ["off"], // 禁止布尔上下文中使用非布尔类型
	"@typescript-eslint/strict-void-return": ["off"] // 禁止将有返回值的函数传给 void 形参位置
};

const love: Partial<Linter.RulesRecord> = { // https://github.com/mightyiam/eslint-config-love
	"@typescript-eslint/no-empty-function": ["off"], // 禁用空函数
	"@typescript-eslint/no-magic-numbers": ["off"], // 禁用魔法数字
	"@typescript-eslint/no-unnecessary-type-parameters": ["off"], // 禁用不必要的泛型类型参数
	"@typescript-eslint/no-unsafe-assignment": ["off"], // 禁用不安全的类型赋值
	"@typescript-eslint/no-unsafe-call": ["off"], // 禁用不安全的函数调用
	"@typescript-eslint/no-unsafe-enum-assignment": ["off"], // 禁用不安全的枚举赋值
	"@typescript-eslint/no-unsafe-member-access": ["off"], // 禁用不安全的成员访问
	"@typescript-eslint/no-unsafe-return": ["off"], // 禁用不安全的返回值
	"@typescript-eslint/no-unsafe-type-assertion": ["off"], // 禁用不安全的类型断言
	"@typescript-eslint/prefer-destructuring": ["off"], // 解构赋值(有异议)
	"@typescript-eslint/use-unknown-in-catch-callback-variable": ["off"], // catch 函数中使用未知类型
	"complexity": ["off"], // 代码复杂度
	"eslint-comments/no-unlimited-disable": ["off"], // 无限制使用禁用注释
	"eslint-comments/require-description": ["off"], // 禁用注释必须包含描述
	"guard-for-in": ["off"], // for-in 循环安全性
	"max-depth": ["off"], // 嵌套块深度
	"max-nested-callbacks": ["off"], // 嵌套回调深度
	"promise/avoid-new": ["off"] // 使用 new 创建 Promise
};

const react: Partial<Linter.RulesRecord> = { // https://github.com/jsx-eslint/eslint-plugin-react
	"react/prop-types": ["off"], // 关闭 PropTypes 提示
	"react/react-in-jsx-scope": ["off"], // React v17+ JSX 自动转换，无需强制引入 React
	"react-hooks/exhaustive-deps": ["warn"], // 检查 Effect/Memo/Callback 依赖数组完整性
	"react-hooks/rules-of-hooks": ["error"] // 强制 Hooks 仅在顶层与 React 函数中调用
};

const vue: Partial<Linter.RulesRecord> = { // https://eslint.vuejs.org/rules
	"sort-keys": ["off"],
	"vue/block-order": ["error", { order: ["template", "style[scoped]", "style:not([scoped])", "script"] }], // 块顺序(只能 Vue3 使用，代替 component-tags-order)
	"vue/component-definition-name-casing": ["error", "kebab-case"], // 组件定义名称形式
	"vue/html-indent": ["error", "tab"], // HTML 缩进
	"vue/html-self-closing": ["off"], // HTML 标签自行关闭
	"vue/max-attributes-per-line": ["error", { multiline: 1, singleline: 3 }], // HTML 标签每行最大属性个数
	"vue/multi-word-component-names": ["off"], // 多个单词组成组件名称
	"vue/mustache-interpolation-spacing": ["error", "never"], // HTML 插值间距
	"vue/singleline-html-element-content-newline": ["off"], // HTML 单行内容换行
	"vue/sort-keys": ["error", "asc", { ignoreGrandchildrenOf: ["components", "computed", "directives", "filters", "inject", "name", "props", "watch"], natural: true }] // 对象键值排序
};

const community: Partial<Linter.RulesRecord> = { // https://eslint-community.github.io/eslint-plugin-eslint-comments/rules
	"@eslint-community/eslint-comments/require-description": ["off"] // 禁用注释必须包含描述
};

const stylistic: Partial<Linter.RulesRecord> = { // https://eslint.style/rules
	// "@stylistic/array-bracket-newline": ["error", "consistent"], // 废弃，使用 list-style 代替
	// "@stylistic/array-bracket-spacing": ["error"], // 废弃，使用 list-style 代替
	// "@stylistic/array-element-newline": ["error", "consistent"], // 废弃，使用 list-style 代替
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
	// "@stylistic/function-call-argument-newline": ["error", "consistent"], // 废弃，使用 list-style 代替
	"@stylistic/function-call-spacing": ["error"],
	// "@stylistic/function-paren-newline": ["error", "consistent"], // 废弃，使用 list-style 代替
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
	// "@stylistic/jsx-indent": ["error", "tab"], // 废弃，使用 indent 代替
	"@stylistic/jsx-indent-props": ["error", "tab"],
	"@stylistic/jsx-max-props-per-line": ["error", { maximum: { multi: 1, single: 3 } }],
	"@stylistic/jsx-newline": ["error", { prevent: true }],
	"@stylistic/jsx-one-expression-per-line": ["off"],
	"@stylistic/jsx-pascal-case": ["error", { allowNamespace: true }],
	// "@stylistic/jsx-props-no-multi-spaces": ["error"], // 废弃，使用 no-multi-spaces 代替
	"@stylistic/jsx-quotes": ["error"],
	"@stylistic/jsx-self-closing-comp": ["error", { html: false }],
	// "@stylistic/jsx-sort-props": ["error", { callbacksLast: true, ignoreCase: true, noSortAlphabetically: false, reservedFirst: true, shorthandLast: true }], // 废弃，使用 perfectionist/sort-jsx-props 代替
	"@stylistic/jsx-tag-spacing": ["error", { beforeClosing: "never" }],
	"@stylistic/jsx-wrap-multilines": ["off"],
	"@stylistic/key-spacing": ["error"],
	"@stylistic/keyword-spacing": ["error"],
	"@stylistic/line-comment-position": ["off"],
	"@stylistic/linebreak-style": ["error"],
	"@stylistic/lines-around-comment": ["error", { afterHashbangComment: false, afterLineComment: false, beforeLineComment: false }],
	"@stylistic/lines-between-class-members": ["error", "never"],
	"@stylistic/list-style": ["error", { // 括号内的间距与换行风格，替代已废弃的 array-bracket-newline、object-curly-spacing 等规则
		overrides: {
			"()": { // 函数形参与调用参数
				singleLine: { spacing: "never" }
			},
			"<>": { // 泛型参数
				singleLine: { spacing: "never" }
			},
			"[]": { // 数组
				singleLine: { spacing: "never" }
			},
			"{}": { // 对象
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
	// "@stylistic/object-curly-newline": ["error"], // 废弃，使用 list-style 代替
	// "@stylistic/object-curly-spacing": ["error", "always"], // 废弃，使用 list-style 代替
	// "@stylistic/object-property-newline": ["off"], // 废弃，使用 list-style 代替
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

const perfectionist: Partial<Linter.RulesRecord> = { // https://perfectionist.dev/rules
	"perfectionist/sort-jsx-props": ["error", { // JSX 属性排序(reserved → unknown → shorthand → callback，忽略大小写)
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

const sortProperties: Partial<Linter.RulesRecord> = { // https://github.com/haenah/eslint-plugin-sort-properties
	"sort-properties/sort-interface": ["warn"], // interface 成员排序
	"sort-properties/sort-object-destructing": ["warn"], // 对象解构属性排序
	"sort-properties/sort-object-expression": ["warn"], // 对象字面量属性排序
	"sort-properties/sort-type-literal": ["warn"] // type 字面量成员排序
};

const jsRules: Partial<Linter.RulesRecord> = { ...js, ...ts, ...love, ...community, ...stylistic, ...perfectionist, ...sortProperties };
const reactRules: Partial<Linter.RulesRecord> = { ...js, ...ts, ...love, ...community, ...react, ...stylistic, ...perfectionist, ...sortProperties };
const vueRules: Partial<Linter.RulesRecord> = { ...js, ...ts, ...love, ...community, ...vue, ...stylistic, ...perfectionist, ...sortProperties };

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
		"perfectionist": PerfectionistPlugin,
		"sort-properties": SortPropertiesPlugin
	}
}, {
	files: ["**/*.{js,cjs,mjs,ts,cts,mts}"],
	name: "js and ts",
	rules: jsRules
}, {
	files: ["**/*.html"],
	languageOptions: {
		parserOptions: {
			extraFileExtensions: [".html"]
		}
	},
	name: "html",
	plugins: {
		html: HtmlPlugin
	},
	rules: jsRules
}, {
	extends: [
		ReactPlugin.configs.flat.recommended,
		ReactHooksPlugin.configs.flat.recommended
	],
	files: ["**/*.{jsx,cjsx,mjsx,tsx,ctsx,mtsx}"],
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
	files: ["**/*.vue"],
	languageOptions: {
		parserOptions: {
			extraFileExtensions: [".vue"],
			parser: TypescriptEslint.parser
		}
	},
	name: "vue",
	rules: vueRules
});

export default eslintConfig;