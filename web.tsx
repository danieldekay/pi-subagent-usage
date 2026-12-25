// What a conversation spent, shown where it chats: a composer footer part (`ComposerParts`, the transcript plugin's
// registry) that draws the tokens in and out below the field — in the main chat thread and in every subagent's
// composer alike (the built-in footer beside it already names the model and the conversation's cost) — a session
// header item (`SessionParts`) with the whole strip for apps that place a session frame with a header, and the
// spawn tool's card (`ToolCards`) carrying the started subagent's figures in the main transcript, live while it
// runs. All of it is read from A and the page's feed (Durable's `pi.usage` ledger, the conversation's model
// choice), never waking the session's worker.

import type { SessionId } from "@earendil-works/pi-roam/v1";
import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import type { ConversationKey } from "@earendil-works/pi-roam/v1/harness";
import { useMessages } from "@earendil-works/pi-roam/v1/web";
import {
	type ComposerButtonProps,
	composerPart,
	type SessionPartProps,
	SessionParts,
	toolCard,
} from "@earendil-works/pi-roam/v1/web/transcript";
import { costWords, tokenWords } from "./figures.ts";
import { messages } from "./messages.ts";
import { usageSpawnCard } from "./spawn-card.tsx";
import styles from "./usage.module.css";
import { useConversationUsage } from "./usage.ts";

/** The spawn tool's name, whose card this plugin replaces (plugin order: dk. sorts before pi.). */
const SPAWN_TOOL = "pi__subagents__tools__spawn";

export default defineFacet((_host, self) => {
	composerPart(self, { slot: "footer", part: "dk.subagent-usage.tokens", component: UsageTokens });
	self.contribute(SessionParts, [{ slot: "header", part: "dk.subagent-usage.strip", component: UsageStripItem }]);
	toolCard(self, SPAWN_TOOL, usageSpawnCard);
	self.contribute(Translations, messages.translations);
});

/** The words the tooltip says: the prompt's parts, the output and the cost. */
function useDetail(totals: ReturnType<typeof useConversationUsage>["totals"]): string | undefined {
	const { t } = useMessages(messages);
	return totals === undefined
		? undefined
		: t(
				"detail",
				tokenWords(totals.input),
				tokenWords(totals.cacheRead),
				tokenWords(totals.cacheWrite),
				tokenWords(totals.output),
				costWords(totals.cost),
			);
}

/**
 * The footer part: the conversation's tokens in and out beside the composer's other figures. Nothing outside a
 * session's composer, and while nothing was spent yet (a spawn that never ran).
 */
function UsageTokens({ where }: ComposerButtonProps) {
	const session = where.session;
	const conversation = where.conversation;
	if (session === undefined || conversation === undefined) return null;
	return <Tokens conversation={conversation} session={session} />;
}

/** The footer part's figures for `conversation`; its hold is the page's own for the composer's conversation. */
function Tokens({ session, conversation }: { readonly session: SessionId; readonly conversation: ConversationKey }) {
	const { totals } = useConversationUsage(session, conversation);
	const detail = useDetail(totals);
	if (totals === undefined) return null;
	return (
		<span className={styles.tokens} data-subagent-usage-tokens="" title={detail}>
			<span data-subagent-usage-in>↑ {tokenWords(totals.input + totals.cacheRead + totals.cacheWrite)}</span>
			<span data-subagent-usage-out>↓ {tokenWords(totals.output)}</span>
		</span>
	);
}

/** The header item: the whole strip — model, tokens in and out, cost — for a host that renders session headers. */
function UsageStripItem({ session, conversation }: SessionPartProps) {
	return <Strip conversation={conversation} session={session} />;
}

/** The header item's strip for `conversation`; its hold is the page's own for the conversation in view. */
function Strip({ session, conversation }: { readonly session: SessionId; readonly conversation: ConversationKey }) {
	const { model, totals } = useConversationUsage(session, conversation);
	const detail = useDetail(totals);
	if (model === undefined && totals === undefined) return null;
	return (
		<span className={styles.strip} data-subagent-usage="">
			{model === undefined ? null : (
				<span className={styles.model} data-subagent-usage-model="">
					{model}
				</span>
			)}
			{totals === undefined ? null : (
				<span className={styles.figures} data-subagent-usage-figures="" title={detail}>
					<span data-subagent-usage-in>↑ {tokenWords(totals.input + totals.cacheRead + totals.cacheWrite)}</span>
					<span data-subagent-usage-out>↓ {tokenWords(totals.output)}</span>
					<span data-subagent-usage-cost>{costWords(totals.cost)}</span>
				</span>
			)}
		</span>
	);
}
