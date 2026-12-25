// A conversation's usage as the page's parts draw it: its model and its ledger's sums, from two holds (the
// conversation's choice on A, its feed's view) — shared by the header item, the composer's footer part and the
// spawn card. Every hold is the page's own reference: reading it never wakes the session's worker.

import type { SessionId } from "@earendil-works/pi-roam/v1";
import type { ConversationKey, ModelChoice } from "@earendil-works/pi-roam/v1/harness";
import type { ProviderRows } from "@earendil-works/pi-roam/v1/providers";
import { AgentConversation, ConversationChoice } from "@earendil-works/pi-roam/v1/sessions";
import { useHeld } from "@earendil-works/pi-roam/v1/web";
import { useSessionModels } from "@earendil-works/pi-roam/v1/web/providers";
import { useSessionAgent } from "@earendil-works/pi-roam/v1/web/sessions";
import { ledgerOf, type Totals, totalsOf } from "./figures.ts";

/** What the feed hold reads: the conversation's view (its `pi.usage` ledger among the docs). */
const VIEW_READ = ["view"] as const;

/** What A is read for besides the choice: the conversations (the main one's row, for an inherited model) and main. */
const MAIN_READ = ["conversations", "main"] as const;

/** What a conversation's usage comes to as the parts draw it. */
export type Usage = {
	/** The model it answers on, named for the session's providers; `undefined` while the choices load. */
	readonly model: string | undefined;
	/** The sums over the ledger; `undefined` while nothing was spent yet. */
	readonly totals: Totals | undefined;
};

/** Reads a conversation's usage: its model and its ledger's sums. */
export function useConversationUsage(session: SessionId, conversation: ConversationKey): Usage {
	const choice = useHeld(ConversationChoice, { session, conversation }, ["model"]);
	const feed = useHeld(AgentConversation, { session, conversation }, VIEW_READ);
	const agent = useSessionAgent(session, MAIN_READ);
	const offered = useSessionModels(session, "own");
	const models = offered.kind === "ready" ? offered.rows : undefined;
	const own = choice.kind === "ready" ? choice.held.data.model : undefined;
	const main =
		agent.kind === "ready"
			? (agent.held.data.conversations.rows.find((row) => row.conversation === agent.held.data.main)?.model ?? null)
			: undefined;
	// The model the conversation answers on: its own choice, else the main conversation's (an inherited one).
	const effective = own === undefined ? undefined : (own ?? main ?? null);
	const ledger = feed.kind === "ready" ? ledgerOf(feed.held.data.view) : undefined;
	return {
		model: effective === null || effective === undefined ? undefined : modelName(effective, models),
		totals: totalsOf(ledger),
	};
}

/** A model's name as the session's providers list it, else its id (a model no provider here offers). */
function modelName(choice: ModelChoice, models: readonly ProviderRows[] | undefined): string {
	const offered = models
		?.find((row) => row.provider === choice.provider)
		?.models.find((row) => row.model === choice.model);
	return offered?.name ?? choice.model;
}
