import { format } from "prettier";

const cases = {
	oneSpace: "para \nnext\n",
	oneSpaceEof: "para \n",
	threeSpaces: "para   \nnext\n",
	twoSpaces: "para  \nnext\n",
	twoSpacesEof: "para  \n"
};

for (const parser of ["markdown", "mdx"]) {
	for (const [name, text] of Object.entries(cases)) {
		const out = await format(text, { parser });
		console.log(parser, name, JSON.stringify(text), "->", JSON.stringify(out));
	}
}