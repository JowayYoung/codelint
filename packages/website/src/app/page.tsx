import type { ReactElement } from "react";
import { Fragment } from "react";

import { Coverage, Cta, Faq, Features, Footer, Header, Hero, Loop, Rules, Showcase, Ticker, Usage, Why } from "../components";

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
				<Features />
				<Showcase />
				<Usage />
				<Rules />
				<Coverage />
				<Faq />
				<Cta />
			</main>
			<Footer />
		</Fragment>
	);
}

export default Home;