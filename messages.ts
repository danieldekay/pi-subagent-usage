// The plugin's texts people read: the strips' tooltip and the spawn card's words.

import { subagentUsagePlugin } from "./plugin.ts";

export const messages = subagentUsagePlugin.messages({
	en: {
		detail: (input: string, cacheRead: string, cacheWrite: string, output: string, cost: string) =>
			`Input ${input} · cache read ${cacheRead} · cache write ${cacheWrite} · output ${output} · cost ${cost}`,
		spawned: (name: string) => `Spawned ${name}`,
		spawning: (name: string) => `Spawning ${name}`,
		spawnedUnnamed: "Spawned a subagent",
		spawningUnnamed: "Spawning a subagent",
		calls: (count: number, place: "first" | "later") =>
			place === "first" ? `Spawned ${count} subagents` : `spawned ${count} subagents`,
		openAgent: (name: string) => `Open ${name}`,
		itemStarted: "Started",
	},
	de: {
		detail: (input: string, cacheRead: string, cacheWrite: string, output: string, cost: string) =>
			`Eingabe ${input} · Cache-Lesezugriffe ${cacheRead} · Cache-Schreibzugriffe ${cacheWrite} · Ausgabe ${output} · Kosten ${cost}`,
		spawned: (name: string) => `${name} gestartet`,
		spawning: (name: string) => `${name} wird gestartet`,
		spawnedUnnamed: "Ein Subagent gestartet",
		spawningUnnamed: "Ein Subagent wird gestartet",
		calls: (count: number, place: "first" | "later") =>
			place === "first" ? `${count} Subagents gestartet` : `${count} Subagents gestartet`,
		openAgent: (name: string) => `${name} öffnen`,
		itemStarted: "Gestartet",
	},
});
