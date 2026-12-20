const DEFAULT_PATTERN = "[ \\t]+";

interface TrailingOptions {
	includeEmptyLines?: boolean
	pattern?: string
}

interface TrailingRegion {
	end: number
	start: number
}

function createRegExp(pattern: string, includeEmptyLines: boolean): RegExp {
	const group = `(?<trailing>${pattern})$`;
	return new RegExp(includeEmptyLines ? group : `\\S${group}`, "gm");
}

function safeRegExp(pattern: string, includeEmptyLines: boolean): RegExp {
	try {
		return createRegExp(pattern, includeEmptyLines);
	} catch {
		return createRegExp(DEFAULT_PATTERN, includeEmptyLines);
	}
}

function findTrailingRegions(text: string, options: TrailingOptions = {}): TrailingRegion[] {
	const includeEmptyLines = options.includeEmptyLines ?? true;
	const pattern = options.pattern ?? DEFAULT_PATTERN;
	const regexp = safeRegExp(pattern, includeEmptyLines);
	const regions: TrailingRegion[] = [];
	let match = regexp.exec(text);
	while (match !== null) {
		const length = match.groups?.trailing?.length ?? 0;
		if (length > 0) {
			const end = match.index + match[0].length;
			regions.push({ end, start: end - length });
		} else if (match[0].length === 0) {
			regexp.lastIndex++;
		}
		match = regexp.exec(text);
	}
	return regions;
}

function trimRegions(text: string, regions: TrailingRegion[]): string {
	if (regions.length === 0) {
		return text;
	}
	let content = "";
	let cursor = 0;
	for (const region of regions) {
		content += text.slice(cursor, region.start);
		cursor = region.end;
	}
	content += text.slice(cursor);
	return content;
}

function trimTrailingSpaces(text: string, options: TrailingOptions = {}): { content: string; count: number } {
	const regions = findTrailingRegions(text, options);
	return { content: trimRegions(text, regions), count: regions.length };
}

export type { TrailingOptions, TrailingRegion };
export { findTrailingRegions, trimRegions, trimTrailingSpaces };