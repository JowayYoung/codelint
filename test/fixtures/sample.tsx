interface CardProps {
	actions: string[]
	description: string
	title: string
}

interface PanelProps {
	cards: CardProps[]
	heading: string
}

function Card(props: CardProps): JSX.Element {
	return (
		<article className="card">
			<h2>{props.title}</h2>
			<p>{props.description}</p>
			<ul>
				{props.actions.map(action => <li key={action}>{action}</li>)}
			</ul>
		</article>
	);
}

function Panel(props: PanelProps): JSX.Element {
	return (
		<section className="panel">
			<h1>{props.heading}</h1>
			{props.cards.map(card => <Card key={card.title} actions={card.actions} description={card.description} title={card.title} />)}
		</section>
	);
}

export type { CardProps, PanelProps };
export { Card, Panel };