const voidElements = [
	"area",
	"base",
	"br",
	"col",
	"embed",
	"hr",
	"img",
	"input",
	"link",
	"meta",
	"param",
	"source",
	"track",
	"wbr"
];

const rawTextElements = ["script", "style", "textarea", "title"];

const closesParagraph = [
	"address",
	"article",
	"aside",
	"blockquote",
	"dd",
	"details",
	"dialog",
	"div",
	"dl",
	"dt",
	"fieldset",
	"figcaption",
	"figure",
	"footer",
	"form",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"header",
	"hgroup",
	"hr",
	"li",
	"main",
	"menu",
	"nav",
	"ol",
	"p",
	"pre",
	"search",
	"section",
	"summary",
	"table",
	"ul"
];

const impliedClose: Record<string, string[]> = {
	body: ["head"],
	caption: ["caption", "colgroup", "tbody", "td", "tfoot", "th", "thead", "tr"],
	colgroup: ["caption", "colgroup", "tbody", "td", "tfoot", "th", "thead", "tr"],
	dd: ["dd", "dt"],
	dt: ["dd", "dt"],
	li: ["li"],
	optgroup: ["option", "optgroup"],
	option: ["option"],
	rp: ["rp", "rt"],
	rt: ["rp", "rt"],
	tbody: ["caption", "colgroup", "tbody", "td", "tfoot", "th", "thead", "tr"],
	td: ["caption", "colgroup", "td", "th"],
	tfoot: ["caption", "colgroup", "tbody", "td", "tfoot", "th", "thead", "tr"],
	th: ["caption", "colgroup", "td", "th"],
	thead: ["caption", "colgroup", "tbody", "td", "tfoot", "th", "thead", "tr"],
	tr: ["caption", "colgroup", "td", "th", "tr"]
};

const optionalEndTags = [
	"body",
	"caption",
	"colgroup",
	"dd",
	"dt",
	"head",
	"html",
	"li",
	"optgroup",
	"option",
	"p",
	"rp",
	"rt",
	"tbody",
	"td",
	"tfoot",
	"th",
	"thead",
	"tr"
];

export {
	closesParagraph,
	impliedClose,
	optionalEndTags,
	rawTextElements,
	voidElements
};