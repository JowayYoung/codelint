type DeclarationKind = "type" | "value";

function compareKeys(left: string, right: string): number {
	if (left < right) {
		return -1;
	}
	if (left > right) {
		return 1;
	}
	return 0;
}

function compareKinds(left: DeclarationKind, right: DeclarationKind): number {
	if (left === right) {
		return 0;
	}
	return left === "type" ? -1 : 1;
}

function shapeRank(name: string): number {
	if (/^[A-Z][A-Z0-9_]*$/.test(name)) {
		return 2;
	}
	if (/^[A-Z]/.test(name)) {
		return 0;
	}
	return 1;
}

export type { DeclarationKind };
export { compareKeys, compareKinds, shapeRank };