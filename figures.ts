// A conversation's spend ledger and its totals, read off the wire (Durable's `pi.usage` document, as the transcript
// plugin's figures read it). Copies, as the transcript plugin does not publish these types; `test/figures.test.ts`
// pins the sums.

/** pi-ai's `Usage`: tokens by kind and their cost in dollars. */
export type Usage = {
	readonly input: number;
	readonly output: number;
	readonly cacheRead: number;
	readonly cacheWrite: number;
	readonly totalTokens: number;
	readonly cost: {
		readonly input: number;
		readonly output: number;
		readonly cacheRead: number;
		readonly cacheWrite: number;
		readonly total: number;
	};
};

/** A conversation's spend ledger (Durable's `UsageState`): models' responses and tools' results, summed per key. */
export type UsageLedger = {
	readonly models?: Readonly<Record<string, Usage>>;
	readonly tools?: Readonly<Record<string, Usage>>;
};

/** The ledger as the conversation's view carries it (its `docs["pi.usage"]`). */
export function ledgerOf(view: unknown): UsageLedger | undefined {
	const docs = (view as { readonly docs?: Record<string, unknown> } | null | undefined)?.docs;
	const ledger = docs?.["pi.usage"];
	return isLedger(ledger) ? ledger : undefined;
}

function isLedger(value: unknown): value is UsageLedger {
	if (typeof value !== "object" || value === null) return false;
	const { models, tools } = value as { models?: unknown; tools?: unknown };
	return (models === undefined || isBucket(models)) && (tools === undefined || isBucket(tools));
}

function isBucket(value: unknown): value is Readonly<Record<string, Usage>> {
	if (typeof value !== "object" || value === null) return false;
	return Object.values(value).every((usage) => typeof usage === "object" && usage !== null);
}

/** A ledger's totals: prompt tokens (its parts apart) and output tokens, and the cost in dollars. */
export type Totals = {
	readonly input: number;
	readonly cacheRead: number;
	readonly cacheWrite: number;
	readonly output: number;
	readonly cost: number;
};

/** The sums over a ledger's models and tools buckets; `undefined` for a ledger with no usage yet. */
export function totalsOf(ledger: UsageLedger | undefined): Totals | undefined {
	if (ledger === undefined) return undefined;
	const totals = { input: 0, cacheRead: 0, cacheWrite: 0, output: 0, cost: 0 };
	let any = false;
	for (const bucket of [ledger.models, ledger.tools]) {
		if (bucket === undefined) continue;
		for (const usage of Object.values(bucket)) {
			any = true;
			totals.input += usage.input;
			totals.cacheRead += usage.cacheRead;
			totals.cacheWrite += usage.cacheWrite;
			totals.output += usage.output;
			totals.cost += usage.cost.total;
		}
	}
	return any ? totals : undefined;
}

/** A token count in words: whole below a thousand, one decimal to 100k, whole past it ("940", "45.2k", "182k"). */
export function tokenWords(count: number): string {
	if (count < 1000) return String(count);
	const thousands = count / 1000;
	const places = thousands >= 100 ? 0 : 1;
	return `${thousands.toFixed(places)}k`;
}

/** A cost in dollars: four decimals under one, two from one ("$0.0421", "$1.28"). */
export function costWords(dollars: number): string {
	return dollars >= 1 ? `$${dollars.toFixed(2)}` : `$${dollars.toFixed(4)}`;
}
