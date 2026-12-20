/// <reference path="./global.d.ts" />
export { default as eslintConfig } from "./configs/eslint";
export { closesParagraph, impliedClose, optionalEndTags, rawTextElements, voidElements } from "./configs/htmllint";
export { default as markdownlintConfig } from "./configs/markdownlint";
export { default as prettierConfig } from "./configs/prettier";
export { default as stylelintConfig } from "./configs/stylelint";
export { BUILTIN_IGNORES, DEFAULT_IGNORES, LOCK_IGNORES } from "./ignores";
export { CONFIG_NAMES, LINTER_NAMES } from "./names";
export { codelintPlugin } from "./rules";