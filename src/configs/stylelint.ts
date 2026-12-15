import type { Config } from "stylelint";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);

// 将 extends / plugins / overrides[].customSyntax 从纯包名解析为当前包内的绝对路径
// 这样消费方（Linter 的 cwd 不在 easy-codelint）也能正确 require 到这些依赖
// 避免报出 "Could not find \"stylelint-config-standard\"" 之类的错误
// 校验 HTML 与 Vue 的 CSS 时开启配置的 stylelint.configBasedir 与 stylelint.customSyntax
// https://stylelint.io/migration-guide/to-14/
// https://stylelint.io/migration-guide/to-15/
// https://stylelint.io/migration-guide/to-16/
// https://github.com/stylelint/stylelint/blob/14.0.0/docs/migration-guide/to-14.md#syntax-option-and-automatic-inferral-of-syntax
// https://gitmemory.cn/index.php/repo/stylelint/stylelint/issues/5746

const styleRules = {
	"alpha-value-notation": "number",
	"annotation-no-unknown": [true, { ignoreAnnotations: ["default"] }],
	"at-rule-empty-line-before": "never",
	"color-function-notation": "legacy",
	"color-no-invalid-hex": true,
	"comment-empty-line-before": "never",
	"custom-property-empty-line-before": "never",
	"declaration-empty-line-before": "never",
	"import-notation": "string",
	"no-descending-specificity": null,
	"no-empty-source": null,
	"property-no-unknown": [true, {
		ignoreProperties: [
			"text-fill-color",
			"text-stroke",
			"text-stroke-width",
			"text-stroke-color"
		]
	}],
	"rule-empty-line-before": "never",
	"unit-no-unknown": [true, { ignoreUnits: ["rpx"] }]
};

const styleScssRules = {
	"scss/at-rule-no-unknown": null,
	"scss/dollar-variable-empty-line-before": "never"
};

const orderRules = {
	"order/order": [
		"custom-properties",
		"declarations"
	],
	"order/properties-order": [
		// 布局属性
		"display",
		"visibility",
		"overflow",
		"overflow-x",
		"overflow-y",
		"scroll-behavior",
		"scroll-snap-align",
		// 布局属性：浮动
		"float",
		"clear",
		// 布局属性：定位
		"position",
		"inset",
		"left",
		"right",
		"top",
		"bottom",
		"z-index",
		// 布局属性：列表
		"list-style",
		"list-style-type",
		"list-style-position",
		"list-style-image",
		// 布局属性：表格
		"table-layout",
		"border-collapse",
		"border-spacing",
		"caption-side",
		"empty-cells",
		// 布局属性：弹性
		"flex-flow",
		"flex-direction",
		"flex-wrap",
		"justify-content",
		"align-content",
		"justify-items",
		"align-items",
		"justify-self",
		"align-self",
		"flex",
		"flex-grow",
		"flex-shrink",
		"flex-basis",
		"order",
		// 布局属性：多列
		"columns",
		"column-width",
		"column-count",
		"column-gap",
		"column-rule",
		"column-rule-width",
		"column-rule-style",
		"column-rule-color",
		"column-span",
		"column-fill",
		"column-break-before",
		"column-break-after",
		"column-break-inside",
		// 布局属性：格栅
		"grid",
		"grid-template",
		"grid-template-areas",
		"grid-template-rows",
		"grid-template-columns",
		"grid-auto-flow",
		"grid-auto-rows",
		"grid-auto-columns",
		"gap",
		"row-gap",
		"column-gap",
		"grid-area",
		"grid-row",
		"grid-column",
		"grid-row-start",
		"grid-row-end",
		"grid-column-start",
		"grid-column-end",
		// 尺寸属性
		"box-sizing",
		"margin",
		"margin-left",
		"margin-right",
		"margin-top",
		"margin-bottom",
		"padding",
		"padding-left",
		"padding-right",
		"padding-top",
		"padding-bottom",
		"border",
		"border-width",
		"border-style",
		"border-color",
		"border-colors",
		"border-left",
		"border-left-width",
		"border-left-style",
		"border-left-color",
		"border-left-colors",
		"border-right",
		"border-right-width",
		"border-right-style",
		"border-right-color",
		"border-right-colors",
		"border-top",
		"border-top-width",
		"border-top-style",
		"border-top-color",
		"border-top-colors",
		"border-bottom",
		"border-bottom-width",
		"border-bottom-style",
		"border-bottom-color",
		"border-bottom-colors",
		"border-radius",
		"border-top-left-radius",
		"border-top-right-radius",
		"border-bottom-left-radius",
		"border-bottom-right-radius",
		"border-image",
		"border-image-source",
		"border-image-slice",
		"border-image-width",
		"border-image-outset",
		"border-image-repeat",
		"width",
		"min-width",
		"max-width",
		"height",
		"min-height",
		"max-height",
		// 界面属性
		"appearance",
		"outline",
		"outline-width",
		"outline-style",
		"outline-color",
		"outline-offset",
		"outline-radius",
		"outline-radius-topleft",
		"outline-radius-topright",
		"outline-radius-bottomleft",
		"outline-radius-bottomright",
		"background",
		"background-color",
		"background-image",
		"background-repeat",
		"background-repeat-x",
		"background-repeat-y",
		"background-position",
		"background-position-x",
		"background-position-y",
		"background-size",
		"background-origin",
		"background-clip",
		"background-attachment",
		"bakground-composite",
		"mask",
		"mask-mode",
		"mask-image",
		"mask-repeat",
		"mask-repeat-x",
		"mask-repeat-y",
		"mask-position",
		"mask-position-x",
		"mask-position-y",
		"mask-size",
		"mask-origin",
		"mask-clip",
		"mask-attachment",
		"mask-composite",
		"mask-box-image",
		"mask-box-image-source",
		"mask-box-image-width",
		"mask-box-image-outset",
		"mask-box-image-repeat",
		"mask-box-image-slice",
		"box-shadow",
		"box-reflect",
		"backdrop-filter",
		"mix-blend-mode",
		"filter",
		"opacity",
		"object-fit",
		"clip",
		"clip-path",
		"resize",
		"zoom",
		"cursor",
		"pointer-events",
		"touch-callout",
		"user-modify",
		"user-focus",
		"user-input",
		"user-select",
		"user-drag",
		// 文字属性
		"line-height",
		"line-clamp",
		"vertical-align",
		"direction",
		"unicode-bidi",
		"writing-mode",
		"ime-mode",
		"text-overflow",
		"text-decoration",
		"text-decoration-line",
		"text-decoration-style",
		"text-decoration-color",
		"text-decoration-skip",
		"text-underline-position",
		"text-align",
		"text-align-last",
		"text-justify",
		"text-indent",
		"text-stroke",
		"text-stroke-width",
		"text-stroke-color",
		"text-shadow",
		"text-transform",
		"text-size-adjust",
		"text-fill-color",
		"src",
		"font",
		"font-family",
		"font-style",
		"font-stretch",
		"font-weight",
		"font-variant",
		"font-size",
		"font-size-adjust",
		"color",
		// 内容属性
		"tab-size",
		"overflow-wrap",
		"word-wrap",
		"word-break",
		"word-spacing",
		"letter-spacing",
		"white-space",
		"caret-color",
		"quotes",
		"content",
		"content-visibility",
		"counter-reset",
		"counter-increment",
		"page",
		"page-break-before",
		"page-break-after",
		"page-break-inside",
		// 交互属性
		"will-change",
		"perspective",
		"perspective-origin",
		"backface-visibility",
		"transform",
		"transform-origin",
		"transform-style",
		"transition",
		"transition-property",
		"transition-duration",
		"transition-timing-function",
		"transition-delay",
		"animation",
		"animation-name",
		"animation-duration",
		"animation-timing-function",
		"animation-delay",
		"animation-iteration-count",
		"animation-direction",
		"animation-play-state",
		"animation-fill-mode",
		// Webkit 专有属性
		"-webkit-overflow-scrolling",
		"-webkit-box-orient",
		"-webkit-line-clamp",
		"-webkit-tap-highlight-color"
	]
};

const prettierRules = {
	"prettier/prettier": [true, {
		arrowParens: "avoid",
		quoteProps: "preserve",
		tabWidth: 4,
		trailingComma: "none",
		useTabs: true
	}]
};

const stylelintConfig: Config = {
	extends: [
		fileURLToPath(import.meta.resolve("stylelint-config-standard")),
		fileURLToPath(import.meta.resolve("stylelint-config-standard-scss"))
	],
	ignoreFiles: [
		"**/dist/**",
		"**/node_modules/**"
	],
	overrides: [{
		customSyntax: require.resolve("postcss-html"),
		files: ["**/*.html", "**/*.vue"]
	}, {
		customSyntax: require.resolve("postcss-less"),
		files: ["**/*.less"]
	}, {
		customSyntax: require.resolve("postcss-scss"),
		files: ["**/*.css", "**/*.scss"]
	}],
	plugins: [
		require.resolve("stylelint-order"),
		require.resolve("stylelint-prettier")
	],
	rules: {
		...styleRules,
		...styleScssRules,
		...orderRules,
		...prettierRules
	}
};

export default stylelintConfig;