export type DeclarationKind = "type" | "value";

export function compareKeys(left: string, right: string): number {
	if (left < right) {
		return -1;
	}
	if (left > right) {
		return 1;
	}
	return 0;
}

export function compareKinds(left: DeclarationKind, right: DeclarationKind): number {
	if (left === right) {
		return 0;
	}
	return left === "type" ? -1 : 1;
}