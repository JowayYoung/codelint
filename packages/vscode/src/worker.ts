import { parentPort } from "node:worker_threads";
import { runCodelintText } from "@yangzw/codelint-api";

import type { LintRequest, LintResponse } from "./protocol";
import { ConfigService } from "./config";

const FIX_CACHE_LIMIT = 8;
const PREWARM_DELAY = 3000;

interface FixEntry {
	content: string
	text: string
}

interface QueueEntry {
	ids: number[]
	prewarm: boolean
	request: LintRequest
}

const configServices = new Map<string, ConfigService>();
const fixCache = new Map<string, FixEntry>();
const latestTexts = new Map<string, string>();
const pending = new Map<string, QueueEntry>();
const prewarmTimers = new Map<string, ReturnType<typeof setTimeout>>();
let draining = false;

function getConfigService(root: string): ConfigService {
	const cached = configServices.get(root);
	if (cached) {
		return cached;
	}
	const service = new ConfigService(root);
	configServices.set(root, service);
	return service;
}

function cacheFix(filePath: string, entry: FixEntry): void {
	fixCache.delete(filePath);
	fixCache.set(filePath, entry);
	while (fixCache.size > FIX_CACHE_LIMIT) {
		const oldest = fixCache.keys().next().value;
		if (oldest === undefined) {
			break;
		}
		fixCache.delete(oldest);
	}
}

function queueKey(filePath: string, fix: boolean): string {
	return fix ? `fix:${filePath}` : `lint:${filePath}`;
}

function enqueue(request: LintRequest): void {
	const key = queueKey(request.filePath, request.fix);
	const existing = pending.get(key);
	if (existing === undefined || existing.prewarm) {
		pending.set(key, { ids: [request.id], prewarm: false, request });
		return;
	}
	existing.ids.push(request.id);
	existing.request = request;
}

function fingerprint(text: string): string {
	let hash = 0;
	for (let index = 0; index < text.length; index++) {
		hash = hash * 31 + text.charCodeAt(index) | 0;
	}
	return `${text.length}:${hash}`;
}

async function lint(request: LintRequest): Promise<LintResponse> {
	const config = await getConfigService(request.root).getConfig();
	const result = await runCodelintText({
		config,
		cwd: request.root,
		filePath: request.filePath,
		fix: request.fix,
		text: request.text
	});
	return {
		content: result.content,
		fixed: result.fixed,
		id: request.id,
		needsFix: result.needsFix,
		problems: result.problems
	};
}

async function prewarm(request: LintRequest): Promise<void> {
	if (latestTexts.get(request.filePath) !== fingerprint(request.text)) {
		return;
	}
	const cached = fixCache.get(request.filePath);
	if (cached?.text === request.text) {
		return;
	}
	const response = await lint({ ...request, fix: true }).catch(() => null);
	if (response) {
		cacheFix(request.filePath, { content: response.content ?? request.text, text: request.text });
	}
}

function schedulePrewarm(request: LintRequest, needsFix: boolean): void {
	const filePath = request.filePath;
	const existing = prewarmTimers.get(filePath);
	if (existing) {
		clearTimeout(existing);
		prewarmTimers.delete(filePath);
	}
	if (!needsFix) {
		return;
	}
	prewarmTimers.set(filePath, setTimeout(() => {
		prewarmTimers.delete(filePath);
		const key = queueKey(filePath, true);
		if (pending.has(key)) {
			return;
		}
		pending.set(key, { ids: [], prewarm: true, request: { ...request, fix: true } });
		void drain();
	}, PREWARM_DELAY));
}

async function respond(request: LintRequest): Promise<LintResponse> {
	try {
		if (!request.fix) {
			const response = await lint(request);
			schedulePrewarm(request, response.needsFix !== false);
			return response;
		}
		const cached = fixCache.get(request.filePath);
		if (cached?.text === request.text) {
			return {
				content: cached.content,
				fixed: cached.content !== request.text,
				id: request.id,
				needsFix: cached.content !== request.text,
				problems: []
			};
		}
		const response = await lint(request);
		cacheFix(request.filePath, { content: response.content ?? request.text, text: request.text });
		return response;
	} catch(error) {
		return {
			content: request.text,
			error: error instanceof Error ? error.message : String(error),
			fixed: false,
			id: request.id,
			needsFix: false,
			problems: []
		};
	}
}

async function drain(): Promise<void> {
	if (draining) {
		return;
	}
	draining = true;
	try {
		while (pending.size > 0) {
			const entry = pending.entries().next().value;
			if (entry === undefined) {
				break;
			}
			pending.delete(entry[0]);
			if (entry[1].prewarm) {
				await prewarm(entry[1].request);
				continue;
			}
			const response = await respond(entry[1].request);
			for (const id of entry[1].ids) {
				parentPort?.postMessage({ ...response, id });
			}
		}
	} finally {
		draining = false;
	}
}

if (parentPort) {
	parentPort.on("message", (request: LintRequest) => {
		latestTexts.set(request.filePath, fingerprint(request.text));
		enqueue(request);
		void drain();
	});
}