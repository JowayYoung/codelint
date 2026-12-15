import type { UserConfig } from "@commitlint/types";

export default {
	extends: ["@commitlint/config-conventional"],
	rules: {
		"header-max-length": [2, "always", 100],
		"header-min-length": [2, "always", 10],
		"scope-enum": [2, "always", [
			"安全影响",
			"测试影响",
			"格式影响",
			"构建影响",
			"类型影响",
			"配置影响",
			"任务影响",
			"设计影响",
			"文档影响",
			"性能影响",
			"依赖影响",
			"其他影响"
		]],
		"subject-empty": [2, "never"],
		"subject-full-stop": [2, "never", ""],
		"type-empty": [2, "never"],
		"type-enum": [2, "always", [
			"build",
			"chore",
			"cicd",
			"doc",
			"feat",
			"fix",
			"merge",
			"optimize",
			"pfm",
			"refactor",
			"revert",
			"style",
			"sync",
			"test"
		]]
	}
} satisfies UserConfig;