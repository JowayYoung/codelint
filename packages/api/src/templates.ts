type ConfigFormat = "json" | "js" | "ts" | "yaml";

const LINTER_NAMES = ["eslint", "htmllint", "jsonlint", "markdownlint", "prettier", "stylelint", "yamllint"] as const;

const FILE_NAMES: Record<ConfigFormat, string> = {
	js: "codelint.config.js",
	json: "codelint.config.json",
	ts: "codelint.config.ts",
	yaml: "codelint.config.yaml"
};

const SECTIONS = LINTER_NAMES.map(name => `\t${name}: {\n\t\tenable: true,\n\t\tignores: []\n\t}`).join(",\n");

const TS_TEMPLATE = `import type { CodelintConfig } from "@codelint/api";

export default {
${SECTIONS}
} satisfies CodelintConfig;`;

const JS_TEMPLATE = `export default {
${SECTIONS}
};`;

const JSON_TEMPLATE = `{
${LINTER_NAMES.map(name => `\t"${name}": {\n\t\t"enable": true,\n\t\t"ignores": []\n\t}`).join(",\n")}
}`;

const YAML_TEMPLATE = `${LINTER_NAMES.map(name => `${name}:\n  enable: true\n  ignores: []`).join("\n")}`;

const TEMPLATES: Record<ConfigFormat, string> = {
	js: JS_TEMPLATE,
	json: JSON_TEMPLATE,
	ts: TS_TEMPLATE,
	yaml: YAML_TEMPLATE
};

function renderTemplate(format: ConfigFormat): string {
	return TEMPLATES[format];
}

export type { ConfigFormat };
export { renderTemplate, FILE_NAMES };