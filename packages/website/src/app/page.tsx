import type { ReactElement } from "react";
import { Fragment } from "react";

import { BackToTop, Coverage, Cta, Faq, Feature, Footer, Header, Hero, Loop, Rule, Showcase, Ticker, Usage, Why } from "../components";

function Home(): ReactElement {
	return (
		<Fragment>
			<a className="skip-link" href="#main">
				跳到主要内容
			</a>
			<Header />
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
			</main>
			<Footer />
			<BackToTop />
		</Fragment>
	);
}

export default Home;