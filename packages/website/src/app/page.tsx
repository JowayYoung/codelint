import type { ReactElement } from "react";
import { Fragment } from "react";

import { Autofix, Cta, Editor, Faq, Features, Footer, Header, Hero, Languages, Rules, Usage } from "../components";

function Home(): ReactElement {
	return (
		<Fragment>
			<a className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-zinc-900 focus:px-4 focus:py-2 focus:text-sm focus:text-white" href="#main">
				跳到主要内容
			</a>
			<Header />
			<main id="main">
				<Hero />
				<Features />
				<Autofix />
				<Usage />
				<Rules />
				<Languages />
				<Editor />
				<Faq />
				<Cta />
			</main>
			<Footer />
		</Fragment>
	);
}

export default Home;