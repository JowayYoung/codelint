import type { ReactElement, ReactNode } from "react";

import { DocNav } from "../../components/docs";

export interface DocsLayoutProps {
	children: ReactNode
}

function DocsLayout({ children }: DocsLayoutProps): ReactElement {
	return (
		<main className="pb-24 pt-28 sm:pt-32" id="main">
			<div className="shell grid gap-10 lg:grid-cols-12 lg:gap-12">
				<div className="lg:col-span-3">
					<DocNav />
				</div>
				<div className="min-w-0 lg:col-span-9">{children}</div>
			</div>
		</main>
	);
}

export default DocsLayout;