# Subagent usage

A quiet strip in a session's header that shows what the conversation in view has spent: its **model**, its **tokens in and out**, and its **cost** in dollars.

Because the session frame binds header items to the conversation shown, the strip shows a **subagent's** usage while its tab is open, and the main conversation's own while that is in view. On a subagent it answers the questions "which model is this helper on, what did it read and write, what did it cost so far".

- The ↑ figure is the prompt: plain input plus cache read and cache write; hover shows the split.
- The ↓ figure is the output.
- The dollar figure is the summed cost from the conversation's spend ledger (Durable's `pi.usage`), which includes tools that run models.

Everything is read from the session's agent thing and the page's held feed — opening the strip never wakes the session's worker.

## What it does not do

The subagents' summary list above the composer (the popover with one row per subagent) is the subagents plugin's own look and has no extension slot, so its rows carry no cost column; open a subagent (its tab, a row's press) and the header strip shows its usage.

## Install

From a terminal:

```sh
pi-roam plugin install npm:@danieldekay/pi-subagent-usage
```

or **Add plugin** on the Plugins page with the same source. Pin a version with `npm:@danieldekay/pi-subagent-usage@0.0.1`. Source: [github.com/danieldekay/pi-subagent-usage](https://github.com/danieldekay/pi-subagent-usage).

## Develop

```sh
npm install --ignore-scripts
npm run format
npm run check        # tsc, Biome, pi-roam plugin check (needs Node 26.15.1+, e.g. the Pi runtime's node)
npm test
```
