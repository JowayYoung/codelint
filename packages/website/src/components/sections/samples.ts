const LINT_OUTPUT = `<span class="text-zinc-400">$</span> <span class="font-semibold text-emerald-700 dark:text-emerald-400">codelint</span>

<span class="text-zinc-500 dark:text-zinc-400">src/demo.ts</span>
  <span class="text-zinc-400">6:8</span>   <span class="text-red-600 dark:text-red-400">error</span>  <span class="text-zinc-700 dark:text-zinc-300">Missing return type on function.</span>
        <span class="text-zinc-500 dark:text-zinc-500">@typescript-eslint/explicit-function-return-type</span>
  <span class="text-zinc-400">7:13</span>  <span class="text-red-600 dark:text-red-400">error</span>  <span class="text-zinc-700 dark:text-zinc-300">Unexpected any. Specify a different type.</span>
        <span class="text-zinc-500 dark:text-zinc-500">@typescript-eslint/no-explicit-any</span>

<span class="text-red-600 dark:text-red-400">✖ Eslint 发现 2 个问题</span>
<span class="text-emerald-700 dark:text-emerald-400">✔ Jsonlint 通过</span>
<span class="text-emerald-700 dark:text-emerald-400">✔ Markdownlint 通过</span>
<span class="text-emerald-700 dark:text-emerald-400">✔ Stylelint 通过</span>
<span class="text-emerald-700 dark:text-emerald-400">✔ Yamllint 通过</span>
<span class="text-emerald-700 dark:text-emerald-400">✔ 已自动修复 5 个文件</span>
<span class="text-red-600 dark:text-red-400">✖ 发现 2 个问题（2 个错误，0 个警告）</span>`;

export { LINT_OUTPUT };