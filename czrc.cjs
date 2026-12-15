module.exports = {
	messages: {
		body: "说明描述(可用“|”换行)：",
		breaking: "兼容说明：",
		confirmCommit: "确定继续以上的提交吗？",
		customScope: "影响范围：",
		footer: "关联单号：",
		scope: "请选择主要的影响范围：",
		subject: "说明标题：",
		type: "请选择说明的提交类型："
	},
	scopes: [
		{ name: "安全影响" },
		{ name: "测试影响" },
		{ name: "格式影响" },
		{ name: "构建影响" },
		{ name: "类型影响" },
		{ name: "配置影响" },
		{ name: "任务影响" },
		{ name: "设计影响" },
		{ name: "文档影响" },
		{ name: "性能影响" },
		{ name: "依赖影响" },
		{ name: "其他影响" }
	],
	subjectSeparator: ": ",
	types: [
		{ key: "build", name: "📦 构建：更新构建，修改构建事务或项目依赖", value: "build" },
		{ key: "chore", name: "💼 事务：变动事务，修改其它不影响代码的事务", value: "chore" },
		{ key: "cicd", name: "💻 执行：执行脚本，修改CICD或执行脚本的配置", value: "cicd" },
		{ key: "doc", name: "📝 文档：更新文档，修改其它不影响代码的文档", value: "doc" },
		{ key: "feat", name: "✨ 功能：增加功能，迭代项目需求", value: "feat" },
		{ key: "fix", name: "🔨 修复：修复缺陷，修复上一版本存在的问题", value: "fix" },
		{ key: "merge", name: "🔗 合并：合并分支，合并分支代码到其它分支中", value: "merge" },
		{ key: "optimize", name: "📈 优化：改进功能，升级功能模块", value: "optimize" },
		{ key: "pfm", name: "⚡️ 性能：优化性能，提高代码的执行性能", value: "pfm" },
		{ key: "refactor", name: "🧬 重构：重构代码，重写原来功能模块", value: "refactor" },
		{ key: "revert", name: "⏪ 回滚：回滚代码，撤销代码提交", value: "revert" },
		{ key: "style", name: "🎨 样式：更新样式，修改其它不影响逻辑的样式", value: "style" },
		{ key: "sync", name: "🔄 同步：同步分支，同步分支代码到其它分支中", value: "sync" },
		{ key: "test", name: "✅ 测试：更新测试，修改测试用例验证的代码", value: "test" }
	]
};