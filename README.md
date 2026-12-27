# Subagent usage

[![npm](https://img.shields.io/npm/v/@danieldekay/pi-subagent-usage)](https://www.npmjs.com/package/@danieldekay/pi-subagent-usage)
[![license](https://img.shields.io/npm/l/@danieldekay/pi-subagent-usage)](./LICENSE)

`dk.subagent-usage` — a [Pi Roam](https://pi.dev) plugin that shows what each subagent spends, where you already look: the model it answers on, the tokens it read and wrote, and what that cost — in dollars.

![The subagent's spawn card in the main transcript: demo-2, Started, Z.ai: GLM Flash Latest, ↑ 119k ↓ 1.3k, $0.0013](docs/usage.png)

## What it adds

Three surfaces, all reading what the page already holds, so none of them ever wakes the session's worker:

- **The spawn card in the main transcript.** Every subagent tool call that starts a subagent carries its figures — `demo-2 · Started · Z.ai: GLM Flash Latest · ↑ 119k ↓ 1.3k · $0.0013` — and keeps them live while the subagent runs, one update per commit.
- **The composer footer.** `↑ in ↓ out` token counts below the field, in the main chat thread and in every subagent's composer (the footer already names the model and the conversation's cost; this fills in the token counts). Hovering shows the split: plain input, cache read, cache write, output, cost.
- **The session header item.** The whole strip — model, tokens, cost — for apps that place a session frame with a header, bound to whichever conversation is in front.

## Install

```sh
pi-roam plugin install npm:@danieldekay/pi-subagent-usage
```

or **Add plugin** on the Plugins page with the same source. Pin a version with `npm:@danieldekay/pi-subagent-usage@0.0.2`, or install from source with `git:github.com/danieldekay/pi-subagent-usage`.

Requires Pi Roam 1.10 or newer.

## What it does not do

The subagents' summary list above the composer (the popover with one row per subagent) is the subagents plugin's own look and has no extension slot, so its rows carry no cost column. Open a subagent — a row's press opens its tab — and its figures are on the spawn card and in its composer footer.

Costs are the ones the model catalog derives (`pi.usage`'s ledger), summed over the conversation's model responses and tools. A subagent that never got a request shows no figures.

## How it works

- The spawn card replaces the subagents plugin's via the `ToolCards` registry (this plugin's name sorts first, so its card wins; the other subagent tools keep their built-in cards).
- The footer part is a `ComposerParts` entry, bound to the conversation its composer writes to.
- The figures are sums over the conversation's spend ledger (Durable's `pi.usage`), read off the page's held feed; the model comes from the conversation's own choice, falling back to the main conversation's for inherited ones.

## Development

```sh
npm install --ignore-scripts
npm run format
npm run check        # tsc, Biome, pi-roam plugin check (needs Node 26.15.1+, e.g. the Pi runtime's node)
npm test
```

## License

[MIT](./LICENSE)
