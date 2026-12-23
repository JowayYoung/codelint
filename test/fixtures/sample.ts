interface SampleOptions {
	enabled: boolean
	name: string
	retries: number
}

interface SampleSummary {
	items: string[]
	total: number
}

function buildSummary(options: SampleOptions): SampleSummary {
	return {
		items: [options.name],
		total: options.retries
	};
}

export type { SampleOptions, SampleSummary };
export { buildSummary };