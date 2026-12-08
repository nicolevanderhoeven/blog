---
title: "How to plan a murder in Grafana: The Defiant Jazz Incident"
date: 2026-12-08T00:00:00+00:00
draft: false
tags: ["grafana", "grafana labs", "defiant jazz", "grafana assistant", "grafana pages", "ai", "observability", "loki", "prometheus", "tempo", "gcx", "mcp"]
---

*Designing an AI murder mystery you solve with real telemetry*

Every murder is a distributed systems problem if you overengineer it enough.

And as with any sufficiently complex engineering project, a fictional murder benefits from clearly defined objectives, a well-considered architecture, and an unreasonable amount of documentation.

To facilitate your success should you wish to begin such a project yourself, I've distilled the process down to ten actionable items.

No prior experience with homicide required.

## Step 1: Have a good motive

Motive is what separates murder from an accident. I'll confess up front: my primary motive was to propose a reasonable way for humans to work with AI.

AI agents are getting very good at sounding right. They're fast, tireless and confident, and they'll happily give you an answer whether or not they have the evidence for it. Can you imagine what it would be like to have an AI agent alone investigating a murder?

I don't think the answer is to stop using them. I think it's to keep a human in the room who asks, "How do you know?"

So I built a murder mystery where that question decides the case. The agent has the telemetry. You have the judgment. Neither of you solves it alone.

My secondary motive was to create a demo app with which I could teach:

- observability basics
- how to use [Grafana Assistant](https://grafana.com/docs/grafana-cloud/platform/grafana-assistant/)
- how to use Grafana MCP
- how to use [gcx](https://grafana.com/docs/grafana-cloud/ai-tools/gcx/), the Grafana CLI

I actually initially just wanted to create a fully open-source version of the game - something anyone could take apart and put back together again to see how it worked.  During development, though, [Grafana Pages was announced](https://grafana.com/whats-new/2026-10-19-introducing-grafana-pages--build-anything-on-your-data--right-inside-grafana/), and it was a slam dunk in terms of fit for the game. Today, both the [Grafana Cloud](https://grafana.com/docs/grafana-cloud/) version and the OSS versions are fully featured and operational.

## Step 2: Choose the scene

The game is set at the headquarters of Kipsake, a company that rents your sleep. Its employees, called "Dreamers", come to the offices at night to sleep in pods to the soothing sounds of a lullaby. Kipsake's top secret sleep technology then wakes them up just enough to do some work while sleepwalking. The next day, they wake up fully rested and not remembering anything about what they did the night before.

Three of Kipsake's sleepwalkers and their supervisor are at an office holiday party when something unexpected happens. At exactly 03:02 am, the power goes out for five minutes. When it comes back on, the night supervisor, Mr. Hale, is found dead in the elevator.

Luckily (or unluckily for the murderer), Kipsake keeps meticulous records of everything that occurs on its premises. Its surveillance system recorded everything it could that night (barring the 5-minute power outage), and that record is the only witness.

![A Kipsake notice titled Gentler Nights](/assets/20261208-defiant-jazz-murder-01-gentler-nights.png)

*A Kipsake notice titled Gentler Nights*

I had a lot of fun drawing inspiration from some of my favourite works of fiction to craft story beats, settings, and red herrings: the TV series [Severance](https://tv.apple.com/show/severance/umc.cmc.1srk2goyh2q2zdxcx605w8vtx), board games Sherlock Holmes: Consulting Detective and  [Agatha Christie](https://www.agathachristie.com/), [Encyclopedia Brown](https://en.wikipedia.org/wiki/Encyclopedia_Brown), [Sherlock Holmes](https://en.wikipedia.org/wiki/Sherlock_Holmes), and [Nancy Drew](https://en.wikipedia.org/wiki/Nancy_Drew).

The rule I set myself on day one was simple: every clue has to be real telemetry. Not a screenshot of a dashboard, not a paragraph pretending to be a log. If a player is going to find out what happened on the Sleep Floor, they’re going to find it in [Loki](https://grafana.com/docs/loki/latest/), [Prometheus](https://prometheus.io/docs/introduction/overview/) and [Tempo](https://grafana.com/docs/tempo/latest/), the same way you’d find out what happened to a service at 3 a.m.

## Step 3: Have an alibi

Observability data has a texture that’s hard to fake. Logs are noisy. Metrics are smooth until they aren’t. Traces tell you where something went, in order. So I designed the evidence around what each signal is good at.

First, I started with the key bits of information that tell the story of what really happened that night. These are the high-quality signals that condemn or exonerate a suspect. But if I included only these, there wouldn't be much of a mystery.

So next, I worked my way backwards. If this person ends up here at this key moment, where would they be before that? What did they do? Who else was there with them? What messages did they send on chat?

The badge journeys are traces: one trace per badge per night shift, with a span every time a badge touches a door reader or an elevator reader. Power, heart rate from the sleep bands and file progress are metrics. Doors, chat, sleep rings, the ambient microphones and security are logs, one service each.

Records are logs too. Personnel files, detention notes and the notes from the Hush Room were ingested as a single export at the end of the night, one record per log line.

![A Hush Room log line](/assets/20261208-defiant-jazz-murder-02-hush-room-log.png)

*A Hush Room log line*

The hardest part wasn’t the incident. It was everything around it. An anomaly only means something if you know what normal looks like, so the case holds about 14 weeks of ordinary nights and one incident night: roughly 4,300 lines of telemetry in all, counting log lines and metric rows. Most of the work was making the ordinary nights boring in the right way.

Here is what boring looks like. This is a real line from an ordinary night in July, exactly as it appears in the data, before the loader shifts the dates:

```
2026-07-16T00:05:44 source=printer device=dso-printer-1 level=error msg="paper jam tray 2"
```

This LogQL query finds every one of them:

```logql
{service_namespace="kipsake-sleep-floor", service_name="printer"} | logfmt | msg="paper jam tray 2"
```

It returns 30 jams in 14 weeks, about two a week. None of them means anything, and that is why they matter: a strange line only looks strange next to a lot of dull ones.

My favourite clue type exists only because of how real telemetry behaves. During a power cut, some devices keep recording and upload their data later. In the case, those samples are marked as buffered. If you’ve ever been confused by late-arriving data in a real incident, you’ll recognise the feeling.

Just like in constructing an alibi, the records aren't foolproof– but they try to be.

## Step 4: Recruit an accomplice

… but don't tell them everything.

To fulfill my objective of showing how humans and AI can work together, I had to make sure that neither of them could solve the case reliably on their own.

Give the AI all the context, the story, the testimonies and the telemetry, and it simply solves the case. The game becomes a non-issue: you’d be watching your accomplice commit the perfect crime while you held the coat. So the real design work wasn’t hiding clues from the player. It was keeping a clear line between what the human knows and what the AI knows.

That line isn’t artificial. It’s how real incidents work. Humans carry a lot of context that never makes it into a prompt: the look on a colleague’s face in the stand-up, the hunch that this service always misbehaves after a Friday deploy, the body language that tells you someone isn’t saying everything. We can’t pass all of that to an AI, and often we don’t think to. The game just makes that gap visible, and makes you bridge it.

So I split what each of them can see, and then I tuned the case until the AI on its own was confidently wrong. That turned out to be the most measurable design goal I’ve ever had.

![Bar chart titled Outcome by what the AI could see: telemetry only, 43 scored runs, 0% correct; clues only, 262 scored runs, 80% correct; telemetry and clues, 421 scored runs, 91% correct](/assets/20261208-defiant-jazz-murder-03-test-runs.png)

*Results from test runs in the story design phase, using multiple LLMs*

I tweaked the story until across every recorded test, an AI that saw only the telemetry made 43 accusations and got none of them right, and 38 of those wrong answers came with 80% confidence or more. With only the clues, 80% of runs named the right person. With both, the way a human and an AI play together, it was 91% across 421 runs.

The split-context design choice was something I had to enforce on multiple levels:

- In the agent: I had to leave instructions for the agent not to cheat. For the version on [Grafana Play](https://play.grafana.org), that meant creating a [stack-wide rule in Grafana Assistant](https://grafana.com/docs/grafana-cloud/platform/grafana-assistant/configure/rules/) to NOT spoil the game or read the spoiler code. I also reinforced this in the [description of the Grafana Page](https://grafana.com/docs/grafana-cloud/platform/grafana-assistant/platform/pages/#start-a-page-from-discover). Still, a rule is an instruction to a model, not a permission.
- In the code: I split the game into two repos. [One repo is public](https://github.com/nicolevanderhoeven/defiantjazz-player) and only contains the telemetry in [Docker](https://docs.docker.com/). The other is private and contains the leads that humans can choose to investigate, as well as the web app for the game. Ignore rules keep the agent’s file reader away from the raw case files, but not its shell, so players are also told to keep auto-approve off.
- In the UI: Early human playtesters assumed the AI would know all the clues, so I had to spell out that it didn't in several places in the game.

With this structure, players could choose the leads they wanted to investigate further and choose whether to tell AI about their findings. Meanwhile, AI had a better understanding of all the telemetry Kipsake could record, including boring things like weekly facilities reports.

![A Kipsake facilities report for week 11](/assets/20261208-defiant-jazz-murder-04-facilities-report.png)

*A Kipsake facilities report for week 11*

I had accomplices of my own, too.

- Most of the code came from coding agents: [Claude Code](https://claude.com/product/claude-code) running Anthropic’s [Claude Opus 5.5](https://www.anthropic.com/claude) and [Sonnet 5.5](https://www.anthropic.com/claude), and OpenAI’s [Codex](https://github.com/openai/codex), each working in its own copy of the repo. [Firstmate](https://github.com/kunchenguid/firstmate), an open-source orchestrator, handed each task to an agent and kept track of it, with [herdr](https://herdr.dev) running the agents’ terminals. Every change went through [no-mistakes](https://kunchenguid.github.io/no-mistakes/), a validation pipeline that reviews, tests and opens the pull request, and then I reviewed and merged it
- The art is OpenAI’s [gpt-image-2](https://platform.openai.com/docs/guides/image-generation)
- The suspects’ voices are from [ElevenLabs](https://elevenlabs.io)
- The music is from [Eleven Music](https://elevenlabs.io/music), though some music in launch videos were by [Epidemic Sound](https://www.epidemicsound.com/)
- The video clips of the suspects were generated by [Google Veo 3.1](https://deepmind.google/models/veo/)
- The blind playtests brought in even more models: Claude Opus, Sonnet and [Haiku 5.5](https://www.anthropic.com/claude), Codex, Grafana Assistant, [GitHub Copilot](https://github.com/github/copilot-cli), [OpenCode](https://opencode.ai) with free models, [Cursor](https://cursor.com) and [Pi](https://github.com/badlogic/pi-mono).

I personally prompted, modified, and approved everything built with AI. Building an AI murder mystery with AI accomplices felt right. The whole project was about exploring what AI can and can’t do, so I wanted to run into those limits myself.

## Step 5: Acquire a floorplan

No one commits the perfect crime in a building they've never seen.

By this point, I knew what I was making, but I had to decide on the best way to actually ship it. I settled on three ways to play, all with the same story and the same evidence:

- a Grafana Page on Grafana Play, where Grafana Assistant is your accomplice
- a web app online
- a fully local version that runs on your own machine in Docker

The second and third versions cater to people who want to bring their own AI agent through the [Grafana MCP server](https://grafana.com/docs/grafana-cloud/ai-tools/mcp-servers/oss-mcp/) or gcx.

Underneath, it’s all the same telemetry: about 14 weeks of ordinary nights at Kipsake, plus the incident night. The loader shifts it to recent dates and sends the same logs, metrics and traces either to Grafana Cloud or to the local stack.

![Architecture diagram of The Defiant Jazz Incident: play on Grafana Play, online, or fully on your own machine, with every route ending at the same evidence in Grafana Cloud or the local Docker stack](/assets/20261208-defiant-jazz-murder-05-architecture.png)

*Architecture of The Defiant Jazz Incident: play on Grafana Play, online, or fully on your own machine. Every route ends at the same evidence, in Grafana Cloud or in the local Docker stack.*

The main version runs on Grafana Play as a Grafana Page. Rather than build it inside Grafana Assistant, I kept the game’s source in git and imported each new version, so every build came from code I’d reviewed.

Some constraints I didn’t expect:

- File size. Each file in a Page has a size limit (about 128 KB), so the game script was split into three files, and the music and art had to be slimmed down.
- Grafana Pages changes. I happened to build this game just after Pages was announced, so Pages underwent a lot of changes– and with each change, my processes had to change too. At different points, I created and edited Pages in different ways: through gcx, manually via the Grafana UI, importing, and eventually [gcx again](https://grafana.com/docs/grafana-cloud/ai-tools/gcx/resources/build-grafana-pages/). That road was paved with lots of failed builds.
- Measuring play. I wanted to know how people actually play: which leads they follow, how long they take, where they give up. [Faro](https://grafana.com/oss/faro/) sends those events, and a dashboard shows them, including one shared leaderboard for the Page and the web version. More on that in Step 7.

I also added a few Easter eggs around the game, too. They added some complexity in terms of the flow of the game.

## Step 6: Get the timing right

Nobody tells you that when you write fiction in telemetry, time is the enemy.

The story happens at 03:02 on one particular night, but backends don’t like old data. Grafana Cloud rejects metric samples [more than about two hours behind the newest one](https://grafana.com/docs/grafana-cloud/platform/pricing-and-usage/usage-limits/), and [log lines more than seven days old](https://grafana.com/docs/grafana-cloud/send-data/logs/troubleshoot/#entry-too-old). So I made a loader that shifts every timestamp by whole weeks until the incident falls on the most recent Thursday, including the timestamps inside the log lines, so the story stays consistent.

Old evidence has a shelf life, too. On Grafana Cloud, [logs are kept for 31 days and traces for 30](https://grafana.com/docs/grafana-cloud/platform/pricing-and-usage/usage-limits/), so one load of the case stays playable for about a month before it needs a reload.

That raised a new problem on Play. The first versions of the game had the night’s exact dates baked into its questions, so every fresh load of the data meant importing a fresh copy of the game. Now the Page doesn’t name a date at all. Each load carries a case_run label, and the questions ask Grafana Assistant about the night of the power outage in the newest case_run. In testing it found the right night every time, even with two loads sitting side by side on Play, so keeping the game fresh is just a data reload.

The local version had the opposite problem. The case sits on a fixed night in the past, and AI agents default to querying “the last hour”. They came back with nothing, and players thought the setup was broken. So the agent’s instructions (the AGENTS.md file the player’s agent reads) now include a section called “The incident night”. When the stack starts, it writes that night’s exact UTC window into the file, and the agent is told to use that absolute window for every query, with --from and --to rather than a relative --since. If the window is missing, the same section gives the agent one query that finds the night itself: the newest case line in the last 90 days, whose case_run label is the date.

Tempo had its own version. It dates the old badge traces by when they were loaded, not by the night they show, so a search with no time range stops finding them within the first hour. A playtester found that bug while playing with gcx: about 45 minutes after he loaded the case, his agent’s trace search came back with nothing at all. The fix is one line in the same file: search traces from the start of the incident night to now.

## Step 7: Keep a night watch

A game about observability had better be observable, so I instrumented my own crime scene. The Page sends play events through Faro, Grafana’s frontend observability SDK, and a dashboard shows which leads people follow, how long they take and where they give up. Grafana Assistant’s own telemetry from Play lands in [Agent Observability](https://grafana.com/docs/grafana-cloud/observe-and-act/agent-observability/), so I can see what players ask their accomplice. And the only alerting is [Assistant Watchers](https://grafana.com/docs/learning-hub/intro-to-assistant-watchers/): there isn’t a single hand-written alert rule.

![Diagram of the observability setup for The Defiant Jazz Incident: Faro play events go to Frontend Observability, Assistant telemetry goes to Agent Observability, and a dashboard, Assistant Watchers, IRM and Investigations keep watch](/assets/20261208-defiant-jazz-murder-06-observability.png)

*Observability for The Defiant Jazz Incident: the game sends Faro play events to [Frontend Observability](https://grafana.com/docs/grafana-cloud/observe-and-act/monitor-applications/frontend-observability/), Assistant's own telemetry lands in Agent Observability, and a dashboard, Assistant Watchers, [IRM](https://grafana.com/docs/grafana-cloud/observe-and-act/respond-to-incidents/) and [Investigations](https://grafana.com/docs/grafana-cloud/platform/grafana-assistant/platform/investigation/) keep watch.*

I was, in other words, observing people while they observed a murder.

## Step 8: Don't leave evidence behind

Every good criminal knows the risk isn’t the crime; it’s what you leave lying around afterwards. And this game is very nosy: it records which leads players follow, which questions they ask, how long they take and how they score.

So I was careful about what it doesn’t keep. It records fixed events from an allow-list, never anything a player types (apart from an optional leaderboard name), never their Grafana login, and nothing from the story. Each player is a random ID, not a person. The web version records nothing at all if the browser says Do Not Track. The Page on Grafana Play, and the easter eggs beside it, don’t check that setting yet, so they follow the same allow-list rules instead.

The awkward part is that telemetry is hard to un-commit. A test score can’t be deleted from Play’s logs, so my own test games use a name prefix that keeps them off the leaderboard. In observability, as in murder, the best time to avoid leaving evidence is before you leave it.

## Step 9: Use the right tools for the job

I wanted people to play with the agent they already use, so there’s a local version that runs in Docker with Loki, Prometheus, Tempo and Grafana. You connect with gcx, the command line for Grafana, or with the Grafana MCP server. The rule of thumb, from the gcx docs: if your agent lives in a terminal, use gcx; if it lives in a chat window, use MCP.

Cursor users can install the Grafana MCP server with one link, Add to Cursor.

Things that broke on the way:

- [Codespaces](https://docs.github.com/codespaces). I wanted a zero-install route in the browser. The agent’s sign-in redirected to a localhost address that only existed inside the cloud machine, and players got stuck. I dropped it.
- Chat apps and localhost. Some chat apps connect to MCP servers from the vendor’s cloud, not from your laptop, so they can’t reach a server on your machine. The [ChatGPT desktop app](https://openai.com/chatgpt/desktop/) can; [Claude Desktop](https://claude.com/download) needed extra setup; chat apps in a browser can’t at all.
- MCP Apps. An early version drew an evidence board right in the chat, as an MCP App, through a game-only gateway in the Docker stack. But that gateway couldn’t be pointed at a real Grafana, so nothing players set up carried over to their own work. I removed both, and every route now uses the stock Grafana MCP server, read-only.
- A long first message. Some chat apps ignore the instructions an MCP server sends, so those players had to paste a first message. The first version was about 1,550 characters and the top complaint in our own run-through. It’s now about 560, collapsed behind a Copy button.

## Step 10: Do a dry run

A perfect crime is only perfect until someone else walks through it. I had 16 human playtesters before the game launched, testing different parts of the game.

The playtesters did things I never planned for. Here’s some of what changed because of them:

- Lead costs became minutes before dawn. I used to have “thrift points” for each lead, which confused people, so each lead now costs time, with four hours until dawn.
- Setup moved to the start. Players wanted their agent connected before the story began, not halfway through it.
- One route, one set of commands. The local instructions now show only the exact commands for the route you picked, gcx or MCP.
- Questions that work in a terminal. Terminal agents can’t draw the graphs I suggested, so those questions now ask for the query and an [Explore](https://grafana.com/docs/grafana/latest/visualizations/explore/) link.
- The AI’s limits are spelled out. Early players assumed the AI knew every clue, so the game now says plainly what it can and can’t see.
- More to listen to. The at-home interviews got audio versions too, in the same voices.
- Sharper scenes. The break room footage became a single camera that cuts to static when the power goes, and a clue hotspot that pointed at an empty table now points at the right folder.
- Time-range fixes. One playtester didn’t even play alone: his own agent played the local version through gcx and wrote up a bug report by itself, which turned out to be the Tempo time-range problem from Step 6.

![Bar chart titled Playtesters by department: marketing 5, product 5, engineering 2, community and external 4](/assets/20261208-defiant-jazz-murder-07-playtesters.png)

*The humans came from all over the company: marketing, product, engineering, and Grafana Champions from the community… on purpose. I tried to get testers with different inclinations from me, and I even got some Grafana Champions to help out.*

The AI playtesters were stricter. Each one was a fresh, tool-less agent started in its own empty folder, outside any repository, that saw only what the game printed. Afterwards I searched every transcript for the answer file and the story files to make sure none had peeked. They ran with the telemetry only, the clues only, and both, which is where the numbers in Step 4 come from.

I ended up playtesting other people’s products, too. Building something real on Grafana is the best bug hunt there is, and some of the fixes I ended up writing myself:

- Signed-out Grafana Assistant can query data. On Play, Assistant’s data tools didn’t run for signed-out visitors. I changed it so their tool calls run in the browser.
- Suggested questions work signed out. A Page’s Ask Assistant chips opened an empty chat that signed-out visitors couldn’t access. Now they start a real chat.
- Loki range errors no longer look like “no data”. Assistant now surfaces the error instead of sending players to look at an empty night.
- Pages show why a build failed. A failed Page update now shows the build error instead of a generic failure.
- The Pages docs cover time ranges and Faro. I documented query time ranges and the CORS setting Faro needs inside a Page.
- gcx catches typos in Faro app manifests. A misspelled CORS field made gcx report success while storing nothing. gcx now rejects unknown fields.

![A Kipsake file-update notice saying a file is sealed](/assets/20261208-defiant-jazz-murder-08-file-sealed.png)

*A Kipsake file-update notice saying a file is sealed*

## By the numbers

That’s the whole plan. Here’s what it took to pull it off, from the first commit in mid-October to the night before launch:

![Infographic of The Defiant Jazz Incident by the numbers: 34 components, 58 tools, 139 pull requests, 216 commits, 726 scored AI accusations across 95 test runs, and 16 human playtesters](/assets/20261208-defiant-jazz-murder-09-by-the-numbers.png)

*The Defiant Jazz Incident by the numbers: 34 components, 58 tools, 139 pull requests, 216 commits, 726 scored AI accusations across 95 test runs, and 16 human playtesters, as of the day before launch.*

## Now solve it

The AI has the telemetry. You have the clues. Neither of you can solve it alone.

The case is open at [gra.fan/defiantjazz](https://gra.fan/defiantjazz). Share your sleep report, not the answer. Finish a game and you can win Defiant Jazz swag: the five top scores by 31 December win, and so do five players drawn at random.

Now you know how to plan a murder in Grafana. The only question left is whether you can solve one.

## Floor Security left a terminal on.

{{< rawhtml >}}
<p class="codepen" data-height="500" data-default-tab="result" data-slug-hash="qEmLrgZ" data-user="nicolevanderhoeven" style="height: 500px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border: 2px solid; margin: 1em 0; padding: 1em;">
  <span>See the Pen <a href="https://codepen.io/nicolevanderhoeven/pen/qEmLrgZ">Floor Security left a terminal on.</a> by Nicole van der Hoeven (<a href="https://codepen.io/nicolevanderhoeven">@nicolevanderhoeven</a>) on <a href="https://codepen.io">CodePen</a>.</span>
</p>
<script async src="https://public.codepenassets.com/embed/index.js"></script>
{{< /rawhtml >}}

If the terminal doesn't load, [open it on CodePen](https://codepen.io/nicolevanderhoeven/pen/qEmLrgZ).
