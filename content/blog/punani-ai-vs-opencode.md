---
title: Punani AI vs OpenCode: a free coding agent made in Germany
description: Punani AI and OpenCode ran the same small task on the same free model. Both passed. What differed, and where Punani AI is still behind.
date: 2026-12-08
cover: /blog-images/punani-cover.svg
keywords: Punani AI, OpenCode alternative, free AI coding agent, AI coding agent Germany
---

OpenCode is an open source coding agent for the terminal. Punani AI is a younger one, built by Naga Codex in Hamburg. Both run in your terminal and both are MIT licensed. They differ in what they focus on.

Short answer: OpenCode is the larger, more established project. Punani AI focuses on free models first and on asking before risky actions. We ran both on one small task. That is the only test we ran, and it is described below.

## At a glance

| | Punani AI | OpenCode |
|---|---|---|
| Licence | MIT | MIT |
| Made by | Naga Codex, Hamburg | anomalyco/opencode (originally SST) |
| Install | `npm i -g punani-powerd` | curl script, npm, Homebrew |
| Browser interface | Yes, `punani web` on your machine | Not checked here |
| Runtime dependencies | One (`zustand`) | Not checked here |
| Community size | Small | Very large (231,767 GitHub stars at the time of writing) |
| Test task: `npm test` | 4 of 4 pass | 4 of 4 pass |
| Test task: approvals asked | 1 | 0 |
| Test task: time, single run | 28 s | 111 s |

Project facts come from the project pages, the code and GitHub on 8 December 2026. The test rows come from the run described below.

## What we ran

On 8 December 2026 we gave both tools the same task once, on the same free model (`nvidia/nemotron-3.5-super-vl:free` via OpenRouter). Each tool got a fresh copy of the same small Node project, which has `src/prices.js`, `test/prices.test.js` and `node --test` as its test command. The versions were Punani AI 1.1.3 and OpenCode 1.19.5. An AI assistant (Claude) ran the test on a Naga Codex machine, with each tool's configuration as it was on that machine.

The task:

```text
Add a function slugify(title) to
src/slug.js that lowercases the text,
replaces every run of non-alphanumeric
characters with a single hyphen, and
removes leading and trailing hyphens.
Add tests in test/slug.test.js
(node:test) covering:
"Hello World" -> "hello-world",
"  Naga Codex!! Blog  " ->
"naga-codex-blog",
and "---" -> "".
Run npm test and make sure it passes.
Do not change src/prices.js.
```

Punani AI ran as an interactive terminal session. OpenCode ran with `opencode run`, without its `--auto` flag.

**Both succeeded.** Each added `src/slug.js` and `test/slug.test.js`, changed nothing else, and passed all 4 tests. The two functions behave the same.

![Terminal window showing npm test passing 4 of 4 after a run of OpenCode on the same task](/blog-images/punani-opencode-test-run.jpg)

*Screenshot of a second OpenCode run on the same task and model, 8 December 2026, in a fresh copy of the project. Its final `npm test` output matches the table above.*

**Where OpenCode did better:** it finished without asking for anything. Punani AI stopped once to ask for approval before running `npm test`.

**Where Punani AI did better:** it finished sooner, 28 seconds against 111. The two were timed slightly differently (OpenCode's figure includes start-up), and a single run on a free model says little about speed.

One small task cannot show which tool writes better code, and we make no such claim.

## A bug we found and fixed

During testing, Punani AI's first run wrote its files into the home folder instead of the project copy. We removed those files. The cause: when `punani` was started from the home folder, it treated the whole home folder as the project, so it could write there.

The fix was written on 8 December 2026 in the Punani AI repository. When the project is the home folder or a folder above it, Punani AI now warns at start and asks for approval before file and shell actions, unless you answer "always" for the session.

![Terminal window after starting punani from the home folder, showing the warning that every file and shell action asks first](/blog-images/punani-home-warning.png)

*Punani AI 1.1.3 started from the home folder, with the fix installed. It shows the warning and suggests `punani -C <dir>`.*

The fix is not in the published npm package yet. `punani-powerd` 1.1.3 on npm does not include the warning, so `npm i -g punani-powerd` installs the version without the fix.

## Where Punani AI is different

- **Free models first.** Punani AI ranks free providers first. Its site lists OpenRouter free models, Groq, Cerebras, NVIDIA NIM and local Ollama.
- **Approval prompts for risky actions.** Commands that could lose work show an approval prompt. Answer "always" to stop being asked for the session.
- **Your keys.** You paste your own API key. The README says there is no markup on tokens.
- **Same rules in terminal and browser.** `punani web` runs the same agent on your computer, behind a private token.
- **Built in Germany.** Naga Codex builds it in Hamburg, under MIT.

## Where it is behind

Be clear about this before you choose it:

- OpenCode has far more GitHub stars and users. If you need many plugins or help from a large community, check whether OpenCode covers your case first.
- Punani AI is young and has few users. Check its [GitHub repository](https://github.com/Nagacash/Punani-Power-Agent) for open issues before you rely on it for a big project.
- We ran only one small task on both, so we cannot say which writes better code. The sensible test is your own repo.

## Try Punani AI

```bash
npm i -g punani-powerd
punani --init
cd ~/code/my-project
punani
```

It needs Node 20 or newer. `punani --init` asks for a provider and a key, and you can start with a free model.

## Questions and answers

### Is Punani AI free?

The agent is MIT licensed and free to install. Model access depends on the provider: some offer free tiers, and paid providers bill you directly.

### Does Punani AI work offline?

Yes, if you run a local model with Ollama. The agent itself runs on your computer.

### Can I use OpenCode and Punani AI together?

Yes. They are separate tools that each run in your project folder. Use whichever suits the task.

### Who is Punani AI for?

Developers who want to use free models, and people who want to approve risky commands before they run.
