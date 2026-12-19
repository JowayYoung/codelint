"use client";

import type { ReactElement } from "react";
import { useEffect, useState } from "react";

interface CopyButtonProps {
	command: string
}

const BUTTON_CLASS = "group flex items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-left font-mono text-sm text-zinc-900 transition-colors hover:border-zinc-300 hover:bg-zinc-100 active:translate-y-px dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-700 dark:hover:bg-zinc-800";

function CopyButton({ command }: CopyButtonProps): ReactElement {
	const [label, setLabel] = useState("复制");
	useEffect(() => {
		if (label === "复制") {
			return;
		}
		const timer = setTimeout(() => {
			setLabel("复制");
		}, 1600);
		return () => {
			clearTimeout(timer);
		};
	}, [label]);
	async function handleCopy(): Promise<void> {
		try {
			await navigator.clipboard.writeText(command);
			setLabel("已复制");
		} catch {
			setLabel("请手动复制");
		}
	}
	return (
		<button className={BUTTON_CLASS} type="button" onClick={handleCopy}>
			<span className="select-none text-zinc-400">$</span>
			<span className="select-none">{command}</span>
			<span className="ml-auto select-none text-xs text-zinc-400 transition-opacity">{label}</span>
		</button>
	);
}

export { CopyButton };