import type { ReactElement } from "react";

import { Coverage, Cta, Faq, Feature, Hero, Loop, Rule, Showcase, Ticker, Usage, Why } from "../components";
import { FAQS } from "../lib";

const FAQ_STRUCTURED_DATA = JSON.stringify({
	"@context": "https://schema.org",
	"@type": "FAQPage",
	"mainEntity": FAQS.map(item => ({
		"@type": "Question",
		"acceptedAnswer": {
			"@type": "Answer",
			"text": item.answer
		},
		"name": item.question
	}))
});

function Home(): ReactElement {
	return (
		<main id="main">
			<Hero />
			<Ticker />
			<Why />
			<Loop />
			<Feature />
			<Showcase />
			<Usage />
			<Rule />
			<Coverage />
			<Faq />
			<Cta />
			<script dangerouslySetInnerHTML={{ __html: FAQ_STRUCTURED_DATA }} type="application/ld+json" />
		</main>
	);
}

export default Home;