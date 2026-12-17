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
	"details",
	"div",
	"dl",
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
	"main",
	"menu",
	"nav",
	"ol",
	"p",
	"pre",
	"search",
	"section",
	"table",
	"ul"
];

const impliedClose: Record<string, string[]> = {
	dd: ["dd", "dt"],
	dt: ["dd", "dt"],
	li: ["li"],
	optgroup: ["option", "optgroup"],
	option: ["option"],
	rp: ["rp", "rt"],
	rt: ["rp", "rt"],
	tbody: ["tbody", "tfoot", "thead"],
	td: ["td", "th"],
	tfoot: ["tbody", "tfoot", "thead"],
	th: ["td", "th"],
	thead: ["tbody", "tfoot", "thead"],
	tr: ["td", "th", "tr"]
};

const optionalEndTags = [
	"dd",
	"dt",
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