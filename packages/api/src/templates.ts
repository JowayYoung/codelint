import { LINTER_NAMES } from "@yangzw/codelint-config/names";

type ConfigFormat = "json" | "js" | "ts" | "yaml";

const FILE_NAMES: Record<ConfigFormat, string> = {
	js: "codelint.config.js",
	json: "codelint.config.json",
	ts: "codelint.config.ts",
	yaml: "codelint.config.yaml"
};

const TYPE_SOURCES = ["@yangzw/codelint-cli", "@yangzw/codelint-api"];

const SECTIONS = LINTER_NAMES.map(name => `\t${name}: {\n\t\tenable: true,\n\t\tignores: []\n\t}`).join(",\n");

const TS_BODY = `export default {
${SECTIONS}
}`;

const TS_TEMPLATE = `${TS_BODY} satisfies CodelintConfig;`;

const JS_TEMPLATE = `export default {
${SECTIONS}
};`;

const JSON_TEMPLATE = `{
${LINTER_NAMES.map(name => `\t"${name}": {\n\t\t"enable": true,\n\t\t"ignores": []\n\t}`).join(",\n")}
}`;

const YAML_TEMPLATE = LINTER_NAMES.map(name => `${name}:\n  enable: true\n  ignores: []`).join("\n");

const TEMPLATES: Record<Exclude<ConfigFormat, "ts">, string> = {
	js: JS_TEMPLATE,
	json: JSON_TEMPLATE,
	yaml: YAML_TEMPLATE
};

function renderTemplate(format: ConfigFormat, typeSource?: string | null): string {
	if (format !== "ts") {
		return TEMPLATES[format];
	}
	if (!typeSource) {
		return TS_BODY;
	}
	return `import type { CodelintConfig } from "${typeSource}";\n\n${TS_TEMPLATE}`;
}

export type { ConfigFormat };
export { renderTemplate, FILE_NAMES, TYPE_SOURCES };