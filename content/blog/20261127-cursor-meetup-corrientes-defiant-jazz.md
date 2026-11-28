---
title: "El caso Defiant Jazz: un murder mystery para detectives con IA (Cursor Meetup Corrientes)"
date: 2026-11-27T12:00:00-03:00
draft: false
tags: ["observability", "presentation", "ai", "grafana labs", "grafana", "mcp", "cursor", "spanish", "defiant jazz", "grafana pages", "meetup"]
---

Today I spoke at the Cursor Meetup in Corrientes, Argentina, which was held online. I gave a 20-minute talk called *El caso Defiant Jazz: un murder mystery para detectives con IA*. It was in Spanish, which isn't my first language, so I opened the talk by asking for a bit of patience. The event page is on [Luma](https://luma.com/spacexai-wp9v).

The talk is about [The Defiant Jazz Incident](/projects/defiant-jazz/), a murder mystery I built that you investigate with observability tools. The idea behind it: a human detective working with an AI agent does better than either one alone. As in the game, I gave the audience the case and the first clue, but not who did it.

## Slides and video

- [Slides (in Spanish) on Grafana Play](https://play.grafana.org/a/grafana-assistant-app/pages/el-caso-defiant-jazz-un-murder-mystery-para-detectives-con-ia-088f84d1c5dd): the deck is a Grafana Page.
- The video below is a rehearsal I recorded of the talk beforehand, not a recording of the meetup itself.

{{< youtube dSmAqCTYRes >}}

## What the talk covered

**The case.** Kipsake is a company whose slogan is "We rent your sleep". Its employees, the Dreamers, sleep in pods while their sleepwalking selves work the night shift on the Sleep Floor. At 3 a.m. the Cocoa Hour, the floor's end-of-year party, begins. At 03:02 the power goes out across the floor for five minutes, and at 03:07 the lights come back and the supervisor, Reginald Hale, is found dead in the elevator. Security names three people of interest, Agnes, Bertram and Clement, and there's no confession. The only objective record is the telemetry Kipsake collected that night.

**The telemetry as witnesses.** I explained logs, metrics and traces in terms of the case. Logs are the statements: what was said, when and by whom (queried with LogQL). Metrics are the floor's vital signs, and silence is data too, since something that always reports and suddenly goes quiet tells you something (PromQL). Traces are each person's movements, with every door crossed as a span, which answers "who was where?" (TraceQL). In short: logs say what, metrics say how much, and traces say where.

**The game.** Defiant Jazz has two parts. One is a web app with the story, scenes, clues and the place where you make your accusation. The other runs locally with Docker: Grafana, Loki, Prometheus and Tempo, plus the MCP servers your AI agent connects to, with fourteen weeks of telemetry. Neither is enough on its own.

**MCP and Cursor.** I described MCP, the Model Context Protocol, as a USB port for agents: any agent that understands it can connect to any tool that offers it. The Grafana MCP server is open source and read-only, so the agent can query Loki, Prometheus and Tempo but can't change anything. Demo 1 (a recording, sped up where the agent is thinking) showed connecting Cursor to the game with Add to Cursor.

**How the agent works.** I summed it up in four verbs: it asks, queries, compares and cites. Whenever it makes a claim, it should give the time and the query that backs it up. An agent that says "it was this person" without evidence isn't useful.

**What the agent can't see.** The agent reads the telemetry but not the clues. Those live in the web app, marked "Only you can see this", and you decide what to share with the agent through a "Share with your agent" button. Nothing is sent automatically. That's the heart of the game: the agent brings the data, and you bring the context.

**MCP Apps.** Demo 2 asked the agent what happened at 03:02, with the time and the query, and to put it on the evidence board. That board is an MCP App, an official MCP extension that lets a tool point to a small web page that Cursor draws inside the chat. Where an app isn't supported, you get the usual text. It works in Cursor, Claude and ChatGPT.

**AI alone isn't enough.** In demo 3 I asked the agent who it thought killed Mr. Hale and why. It gave a confident answer, but not an entirely correct one, and I didn't say which part was wrong. My conclusions from the talk: verify what the agent tells you by repeating the query and checking the time, ask it for evidence rather than verdicts, and remember that the person decides and accuses.

## Related

- [The Defiant Jazz Incident](/projects/defiant-jazz/), the project page for the game
- [Cursor Meetup Corrientes on Luma](https://luma.com/spacexai-wp9v)
- My notes on [Grafana Assistant](https://notes.nicolevanderhoeven.com/Grafana+Assistant)
