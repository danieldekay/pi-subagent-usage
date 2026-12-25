// The ledger's sums and the words they are shown in: pinned, as they are copies the page draws.

import assert from "node:assert/strict";
import { it } from "node:test";
import { costWords, ledgerOf, tokenWords, totalsOf, type Usage } from "../figures.ts";

function usage(input: number, output: number, cost: number): Usage {
	return {
		input,
		output,
		cacheRead: 0,
		cacheWrite: 0,
		totalTokens: input + output,
		cost: { input: cost, output: 0, cacheRead: 0, cacheWrite: 0, total: cost },
	};
}

it("sums the models' and tools' buckets of a ledger", () => {
	const totals = totalsOf({
		models: { "a/model": usage(100, 10, 0.01) },
		tools: { "b/tool": usage(200, 20, 0.02) },
	});
	assert.deepEqual(totals, { input: 300, cacheRead: 0, cacheWrite: 0, output: 30, cost: 0.03 });
});

it("answers undefined for no ledger and for an empty one", () => {
	assert.equal(totalsOf(undefined), undefined);
	assert.equal(totalsOf({}), undefined);
});

it("reads the ledger off a view's docs, and nothing from a view without one", () => {
	const ledger = { models: { "a/model": usage(1, 1, 0) } };
	assert.equal(ledgerOf({ docs: { "pi.usage": ledger } }), ledger);
	assert.equal(ledgerOf({ docs: {} }), undefined);
	assert.equal(ledgerOf(null), undefined);
	assert.equal(ledgerOf(undefined), undefined);
});

it("says token counts in words", () => {
	assert.equal(tokenWords(0), "0");
	assert.equal(tokenWords(940), "940");
	assert.equal(tokenWords(45_200), "45.2k");
	assert.equal(tokenWords(182_400), "182k");
});

it("says costs in dollars", () => {
	assert.equal(costWords(0.04212), "$0.0421");
	assert.equal(costWords(1.283), "$1.28");
});
