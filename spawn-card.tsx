// The spawn tool's card in the main transcript (`pi__subagents__tools__spawn`, replacing the subagents plugin's):
// the started subagent as an item card, its figures on it — model, tokens in and out, cost — live from the
// conversation's spend ledger, so they follow each commit while the subagent runs. The card wins the registry by
// plugin order (dk. before pi.); the other subagent tools keep their built-in cards.

import { FileCard, IconButton, Tooltip } from "@earendil-works/elanor-react";
import type { SessionId } from "@earendil-works/pi-roam/v1";
import type { ConversationKey } from "@earendil-works/pi-roam/v1/harness";
import { OpenInFullIcon, SmartToyIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import { useSessionAgent } from "@earendil-works/pi-roam/v1/web/sessions";
import {
	type CardCall,
	type ItemCall,
	type Label,
	type ToolCard,
	useOpenConversation,
} from "@earendil-works/pi-roam/v1/web/transcript";
import { costWords, tokenWords } from "./figures.ts";
import { messages } from "./messages.ts";
import styles from "./usage.module.css";
import { useConversationUsage } from "./usage.ts";

/** A cut call's name, read from the start of its JSON (code mode keeps long arguments cut for display). */
const NAME = /"name":"([^"\\]*)"/;

/** The card's words for a spawn call: its verb once done and while it runs, and the agent it names. */
function wordsOf(call: CardCall): { readonly verb: Label["verb"]; readonly name: string | undefined } {
	const value = call.args.kind === "object" ? call.args.value.name : NAME.exec(call.args.text)?.[1];
	const name = typeof value === "string" ? value : undefined;
	const verb =
		name === undefined
			? call.status === "pending" || call.status === "running" || call.status === "parked"
				? messages.message("spawningUnnamed")
				: messages.message("spawnedUnnamed")
			: call.status === "pending" || call.status === "running" || call.status === "parked"
				? messages.message("spawning", name)
				: messages.message("spawned", name);
	return { verb, name };
}

/** The spawn tool's card: a row of its own, its item the subagent it started, with its figures. */
export const usageSpawnCard: ToolCard = {
	describe: (call) => {
		const { verb, name } = wordsOf(call);
		return { kind: "agent", verb, object: name };
	},
	running: (call) => {
		const { verb, name } = wordsOf(call);
		return { kind: "agent", verb, object: name };
	},
	summary: (count, place) => ({
		message: messages.message("calls", count, place),
		count,
	}),
	standalone: true,
	item: ({ call }) => <Spawned call={call} />,
};

/** A spawn's row: the subagent it started as an item card, opening its tab where its conversation is known. */
function Spawned({ call }: { readonly call: ItemCall }) {
	const { name } = wordsOf(call);
	if (name === undefined) return null;
	const conversation = resolved(call);
	return conversation === undefined ? (
		<Named name={name} session={call.session} />
	) : (
		<SpawnedCard conversation={conversation} name={name} session={call.session} />
	);
}

/** A spawn card whose call kept no conversation: the subagent now named `name` (names are unique among those not archived). */
function Named({ session, name }: { readonly session: SessionId; readonly name: string }) {
	const hold = useSessionAgent(session, SUBAGENTS_READ);
	const conversation =
		hold.kind === "ready" ? hold.held.data.subagents.rows.find((row) => row.name === name)?.conversation : undefined;
	return <SpawnedCard conversation={conversation} name={name} session={session} />;
}

/** What a spawn card reads of A: its subagents not archived (one hold the page shares). */
const SUBAGENTS_READ = ["subagents"] as const;

/** The card of subagent `name`: its figures beside "Started", a press opening its tab where the host opens one. */
function SpawnedCard({
	name,
	conversation,
	session,
}: {
	readonly name: string;
	readonly conversation: ConversationKey | undefined;
	readonly session: SessionId;
}) {
	const { t } = useMessages(messages);
	const label = t("openAgent", name);
	const open = useOpenConversation();
	const press = open === undefined || conversation === undefined ? undefined : () => open(conversation);
	return (
		<FileCard.Root className={styles.card} data-subagent-card={name}>
			<FileCard.Icon>
				<SmartToyIcon />
			</FileCard.Icon>
			<FileCard.Title render={press === undefined ? undefined : <button onClick={press} type="button" />}>
				{name}
			</FileCard.Title>
			<FileCard.Description>
				{t("itemStarted")}
				{conversation === undefined ? null : <SpawnedUsage conversation={conversation} session={session} />}
			</FileCard.Description>
			{press === undefined ? null : (
				<FileCard.Actions>
					<Tooltip.Root>
						<Tooltip.Trigger
							render={
								<IconButton
									aria-label={label}
									data-subagent-card-open={name}
									hierarchy="tertiary"
									onClick={press}
								>
									<OpenInFullIcon />
								</IconButton>
							}
						/>
						<Tooltip.Portal>
							<Tooltip.Positioner>
								<Tooltip.Popup>{label}</Tooltip.Popup>
							</Tooltip.Positioner>
						</Tooltip.Portal>
					</Tooltip.Root>
				</FileCard.Actions>
			)}
		</FileCard.Root>
	);
}

/** The card's figures: the subagent's model and its tokens in and out, its cost; nothing before its first request. */
function SpawnedUsage({
	conversation,
	session,
}: {
	readonly conversation: ConversationKey;
	readonly session: SessionId;
}) {
	const { model, totals } = useConversationUsage(session, conversation);
	if (model === undefined && totals === undefined) return null;
	const prompt = totals === undefined ? undefined : tokenWords(totals.input + totals.cacheRead + totals.cacheWrite);
	const out = totals === undefined ? undefined : tokenWords(totals.output);
	const spent = totals === undefined ? undefined : costWords(totals.cost);
	return (
		<span className={styles.cardUsage} data-subagent-card-usage="">
			{model === undefined ? null : <span data-subagent-card-model>{model}</span>}
			{prompt === undefined || out === undefined ? null : (
				<span data-subagent-usage-figures="">
					<span data-subagent-usage-in>↑ {prompt}</span>
					<span data-subagent-usage-out>↓ {out}</span>
				</span>
			)}
			{spent === undefined ? null : <span data-subagent-usage-cost>{spent}</span>}
		</span>
	);
}

/**
 * The conversation the call resolved: its subject's (a settled script's call keeps only that), else its result's
 * details' (a running script's); none while it runs.
 */
function resolved(call: ItemCall): ConversationKey | undefined {
	// Stored with the result: read as unknown.
	const kept = call.subject?.conversation;
	if (typeof kept === "string") return kept as ConversationKey;
	const conversation = (call.details as { readonly conversation?: unknown } | null | undefined)?.conversation;
	return typeof conversation === "string" ? (conversation as ConversationKey) : undefined;
}
