---
title: "The Observability Gambit: Telemetry, Difficulty and Evaluation as Predictors of LLM Chess Blunders"
date: 2026-12-28T00:00:00+00:00
draft: false
featured: true
images: ['/assets/20261228-observability-gambit-hero.png']
tags: ["observability", "opentelemetry", "ai", "llm", "chess", "evaluation", "research"]
---

![The Observability Gambit app on a dark navy panel: on the left, the chessboard after 42. Qd4, with the white queen on d4 marked BLUNDER and the engine's preferred square c3 outlined; on the right, the title "The Observability Gambit: Telemetry, difficulty and evaluation as predictors of LLM chess blunders", the chess.move span card for 42. Qd4 by claude-opus-5-5 (eval +4.9 to -9.2, latency 22.20 s, 1412 reasoning tokens), and the AUC step-up from position 0.690 to 0.805.](/assets/20261228-observability-gambit-hero.png)

Can OpenTelemetry traces tell you when an AI agent is about to make a mistake?

Sort of.

A gambit in chess is a bet: you sacrifice something on purpose now in the hopes of gaining a better position, and hopefully a win, later. My mentee [Sonal Gaud](https://sonalgaud12.github.io/) and I made a gambit too: we built a chess app and recorded everything while different LLMs played 2,200 games against [Stockfish](https://stockfishchess.org/), a chess engine. We hoped that the metadata we recorded would be good advance predictors of LLMs making a blunder.

Here's what we learned:

- **How hard the position is predicts mistakes best.** That rating comes from Stockfish: the evaluation does the heavy lifting, and the trace adds to it.
- **Latency is a small, real signal.** Slow moves are a little more likely to be blunders, even after accounting for difficulty.
- **Reasoning tokens add almost nothing once you have latency.** A model that thinks more takes longer, so the latency already says it.
- **Slowness isn't a timely warning.** A move is only slow after the decision is made, and about 98% of very slow moves aren't serious blunders.

What predicts best is all three together: context, evaluation and telemetry. And the evaluation is the deciding factor: telemetry raises suspicions, and the evaluation tells you how far to trust them. For anyone instrumenting AI agents, that changes what's worth recording, and the Endgame is about that.

Sonal and I gave this as a talk at [Open Source Summit Japan](https://events.linuxfoundation.org/open-source-summit-japan/) in Tokyo on 7 December. Here's the recording, and the [slides](https://gra.fan/gambitslides) are on Grafana Play.

{{< youtube jLAEidpfwxE >}}

Read on for more details on our findings.

## The Opening

Before I met Sonal, I had never played chess. Knowing how a piece *can* move doesn't tell you how it *should*, so I had a selfish idea from observability: instrument everything. If I could read my opponent's thoughts, maybe I could tell when it was in trouble.

Recording everything costs time, effort and money now, in the hope of a warning later. In chess, that's a gambit: you give something up now for a better position later, with no guarantee. I went in optimistic. My bet was that slow moves would be risky moves, so latency would be a free early warning that every tracing setup already has.

Why chess? For most agent tasks, "was that a good answer?" is an opinion, or a judgment that arrives days later, or never. In chess, an expert that isn't a language model can tell you exactly what every move cost. That made the question testable.

## The Gambit

The [project page](/projects/observability-gambit/) has the full build, and you can [play the game yourself](https://gambit.gra.fan). In short: an LLM plays against Stockfish, set to about 1400 Elo (the chess proficiency rating of a regular chess club player-- so someone who knows what they're doing). Every move is one trace, built with the OpenTelemetry GenAI semantic conventions, so one query works on Claude and GPT traces alike. A second Stockfish, at full strength, grades every move and attaches the grade to the trace.

Across 7 models and 14 settings (a model plus how much reasoning effort it got), that came to 2,200 games and 78,744 agent moves. The analysis looks at the 29,644 contested moves, where Stockfish had the position within 400 centipawns of equal; 3,854 of those were blunders.

![Bar chart of games per model and effort setting, 2,200 games in all. 200 games each: Haiku 4.5 off, gpt-5.4-mini off and low, Sonnet 5.5 off, Haiku 5.5 off, medium and high, Qwen3-14B off. 100 games each: Sonnet 5.5 medium, Haiku 5.5 low, Opus 5.5 medium, and GPT-6 Luna low, medium and high.](/assets/20261228-observability-gambit-runs.png)

## The Middlegame

There were four factors we wanted to analyse, to see how good each one was at predicting blunders. Two of them, latency and reasoning tokens, come from the OpenTelemetry traces: they're the telemetry. The other two don't need the agent at all: position is context from the board, and difficulty is Stockfish's evaluation.

- **Position** (context). Simple facts about the board before the move: the move number, how many legal moves there are, whether the player is in check, and who's ahead on material, counting a pawn as 1, a knight or bishop as 3, a rook as 5 and a queen as 9. No engine needed.
- **Difficulty** (evaluation). How hard the position is to get right. Some positions are easy and some are traps, and Stockfish can tell which from how its own search behaves: how many moves are nearly as good as the best one, how far the best move is ahead of the next best, whether searching deeper changes its mind, and how many of the legal moves lose a lot. I combined nine such measures into one number per position, the difficulty index, using a simple statistical model that learned from other games how much each measure mattered. It's a property of the board, not of the agent: it's the evaluation, not the trace.
- **Latency** (telemetry). How long the agent took to decide: the duration of the decision span, the part of the trace that covers every model call, tool call and move check for that move, but not Stockfish's grading. I compare it within each model and effort setting, so a slow move means slow for that model, not just a slow model.
- **Reasoning tokens** (telemetry). How much the model thought before answering, counted in tokens, the chunks of text a model reads and writes. Each model call records it in the standard `gen_ai.usage.reasoning.output_tokens` attribute, and one move can take several calls, so I added them up for each move. Like latency, it's compared within each setting.

If you want to explore the data yourself, use the [Observability Gambit explorer](https://gra.fan/ogexplorer) on Grafana Play. The full dataset is on Hugging Face too: the [Observability Gambit dataset](https://huggingface.co/datasets/nicolevdh/observability-gambit) has all 2,200 games, 78,744 agent moves and 22,272 positions, with the grades and telemetry.

To see what each factor is worth, I added them one at a time and measured how well each combination separates blunders from other moves. The scale is AUC (area under the curve). Here's how to read it: pick one blunder and one ordinary move at random, and AUC is the chance that the factor rates the blunder as the riskier of the two. So 0.5 is a coin flip, the factor tells you nothing, and 1.0 is perfect: it always picks out the blunder. For example, position alone scores 0.690, which means it picks out the blunder about 69% of the time.

![Step-up bars: position 0.690, plus difficulty 0.782, plus latency 0.805, plus reasoning tokens 0.805.](/assets/20261228-observability-gambit-step-up.png)

Position alone scores 0.690. Adding difficulty is the big step, to 0.782. Adding latency adds another 0.023, to 0.805. Reasoning tokens add less than 0.001. **Difficulty does most of the work, the trace adds a little on top, and the best prediction uses all three.**

Latency is easy to fool yourself with. Slow moves tend to come late, in hard positions, where blunders happen anyway. So I ran a strict comparison: each blunder against other moves at the same move number, in positions of the same difficulty. For the models that reason, latency still scores between 0.57 and 0.67. It's a small, but significant factor. Much of it is difficulty seen from the outside: hard positions take longer and produce more blunders.

Reasoning tokens, the signal I most wanted to work, told me almost nothing that latency didn't already tell me.

A more frustrating finding was: Even the LLM's reasoning text wasn't reliable.

In the example we showed on stage, Opus 5.5 was about 4.9 pawns ahead at move 42 and played a move that gave away its queen, leaving it about 9.2 pawns behind. It took 2.3 times as long as that model usually took, and its own reasoning summary read: 
> This simplifies a winning position and removes the pin, so I'm not hanging anything.

But it was! 

It sounded sure, and it was wrong. I could see how long it took and what it was considering; what told me it was a mistake was still Stockfish. Across all the games, a very slow move was a serious blunder only about 1.5% to 1.7% of the time, against 0.6% for ordinary moves. Slowness raises a suspicion; it doesn't settle one.

## The Endgame

So, can traces predict when an LLM is about to blunder? 
- Partly yes, as a statistical signal: for the models that reason, a slower move was more likely to be a blunder than other moves at the same point in the game, in positions of the same difficulty. 
- No, as a timely warning: a move is only slow once the decision is made, and about 98% of very slow moves weren't serious blunders.

The gambit paid off a little. OpenTelemetry collected and connected the evidence, but didn't supply the predictor. What predicts best is all three together: context, evaluation and telemetry, and the evaluation is the deciding factor. Seeing more of the model's process gave me clues, and I needed an evaluation to know how much to trust them. In chess, you only know whether a gambit worked once someone strong checks the position. A bet on instrumentation is the same.

The biggest lesson:

> **Traces tell you how your agent played. Evaluations tell you whether it won.**

### Findings outside of chess

If you're building agents with jobs other than playing chess, here are some things you can do to evaluate and observe their decision quality.

**1. Record latency for the whole decision, not just each model call.** In our traces, the agent's decision is one span, with a span inside it for each model call, tool call and move check. The latency signal is the time for the decision, and it's the one trace signal that held up in our games and in all 43 Kaggle models (more on that in the Postgame Analysis below). It's also free: if you trace your agent at all, you have it. Just make sure the decision span measures the agent, not something else. Our grading step sits *beside* the decision, not inside it, so decision time never includes engine time. Otherwise I'd have been measuring Stockfish and calling it the model's thinking.

**2. Record how hard the task was, right next to the trace.** Without difficulty in the data, latency looks like a much stronger signal than it is, because it's mostly echoing how hard the task was. Outside chess you won't get a rating as clean as Stockfish's, so use whatever context you have. My judgement, not something this project tested: for a support agent, that might be the type of ticket or how many tools the request needed; for a coding agent, the size of the change. The point is to have something to compare like with like.

**3. Don't expect reasoning-token counts to catch mistakes.** Once you have the clock, they add almost nothing. Don't lean on the reasoning text either. It sounds just as sure when it's wrong as when it's right. And for two of the three providers we used, what you see isn't the model's thinking at all: Claude gives a summary written by Anthropic, and OpenAI gives a summary that came back empty on roughly one call in six. Only Qwen, on our own server, showed the full thinking. You can only observe what a system emits. (Record reasoning tokens anyway, for cost. In our first batch, two models were thinking by default and I wasn't recording reasoning tokens yet, which I regret.)

**4. Get an evaluation, and attach it to the trace.** The thing that told me whether a move was any good was never in the trace. It was the grade. That's the deciding factor, so put it where you can query it alongside the behaviour.

![Waterfall of one move's trace: chess.move contains invoke_agent, which holds chat, chess.validate_move (failing once, triggering a retry) and execute_tool spans; chess.evaluate sits beside it, followed by a gen_ai.evaluation.result event.](/assets/20261228-observability-gambit-trace-shape.png)

We emit each grade as a `gen_ai.evaluation.result` event linked to the decision span. That lets me ask for every decision that was a blunder and open its trace.

Your agents need something in Stockfish's role: unit tests and deterministic checks (did the SQL return the right rows?), an LLM as judge, a golden dataset of known-good answers, or a person grading a sample of runs. Getting that evaluation is the hard part, and most tasks need several imperfect checks rather than one strong expert. Build them alongside your telemetry, aimed at the outcomes that matter.

## The Postgame Analysis

### Verifying my results on someone else's data

Everything above comes from my agent, my prompt and my opponent, so I wanted to check it on games I didn't set up. I found [Kaggle Game Arena](https://www.kaggle.com/game-arena), Kaggle's public benchmark where AI models play games such as chess against each other. Kaggle publishes the chess games as an [open dataset](https://www.kaggle.com/datasets/kaggle/chess-text-gameplay), and each move comes with telemetry for the model call, including how long it took. The only problem was that the dataset didn't contain Stockfish grades like mine did. 

So I graded the whole dataset with the same Stockfish pipeline: 10,992 episodes from 43 models and 946,931 graded moves. I've published the result, the Kaggle games enriched with Stockfish grades and difficulty, as [Kaggle Game Arena chess, graded](https://huggingface.co/datasets/nicolevdh/kaggle-game-arena-chess-graded) on Hugging Face.

![Forest plot of matched latency AUC for 43 Kaggle Game Arena models. Every interval is above 0.5, from 0.751 down to 0.603; the pooled value is 0.666. Five models also run in the Observability Gambit are highlighted.](/assets/20261228-observability-gambit-kaggle.png)

The regrading confirmed that, in other people's games with 43 different models, slow moves were still a little more likely to be blunders than moves made at the same point in equally hard positions, and difficulty was still the best predictor. 

The pooled latency signal is 0.666, and every one of the 43 models has an interval above 0.5. Difficulty is again the strongest signal, and the trace adds a small, consistent gain for every model.

### Contributing back to OpenTelemetry

Instrumenting the agent with the OpenTelemetry GenAI semantic conventions showed me where they didn't yet cover what I needed, so I sent fixes:

- **Anthropic's reasoning tokens had nowhere to go.** The conventions have a standard attribute for reasoning tokens, but for Anthropic they didn't say where the number comes from. [semantic-conventions-genai#793](https://github.com/open-telemetry/semantic-conventions-genai/pull/793) (merged) maps Claude's thinking tokens to it, and [semantic-conventions-conformance#611](https://github.com/open-telemetry/semantic-conventions-conformance/pull/611) (merged) makes the test kit's fake Anthropic server report them, so instrumentations can be checked. Without it, in one batch, Haiku 5.5 reported 14.1 million thinking tokens across 14,579 model calls that a standards-based dashboard would never see.
- **You can't tell real reasoning from a summary.** Claude gave me a summary of its thinking, while Qwen gave me the raw text, and nothing in the trace said which was which. [semantic-conventions-genai#857](https://github.com/open-telemetry/semantic-conventions-genai/pull/857) (in review) adds a field that marks reasoning as `raw` or `summary`.
- **There was no reasoning total for a whole agent run.** One move can take several model calls, and the agent span had input and output totals but not reasoning. [semantic-conventions-genai#858](https://github.com/open-telemetry/semantic-conventions-genai/pull/858) (in review) adds it.

There's still no standard way to attach an evaluation to a span that has already ended. Check what your own setup is silently dropping.

## Good game

I started this project knowing almost nothing about chess, hoping my traces would let me read my opponent's mind. They didn't, not quite. But they showed me where to look, and Stockfish told me what I was looking at. That's the trade I'd make again with any AI agent: instrument everything, and then find your Stockfish.

If you try this on your agent, by recording latency and difficulty next to the trace and grading the outcomes, I'd love to hear whether slower decisions turn out to be a little more likely to be mistakes for you too, even once you account for how hard the task was.

Thanks for reading, and good game!

## Go deeper

- **Watch the talk:** [The Observability Gambit: Can Traces Predict When an LLM Blunders?](https://www.youtube.com/watch?v=jLAEidpfwxE), from Open Source Summit Japan, where Sonal and I presented this together on 7 December, and [my post from the day](/blog/20261207-observability-gambit-open-source-summit-japan/)
- **How it's built:** the [Observability Gambit project page](/projects/observability-gambit/)
- **Play the game:** [gambit.gra.fan](https://gambit.gra.fan)
- **Explore the data:** the [Observability Gambit explorer](https://gra.fan/ogexplorer) on Grafana Play, where you can replay recorded games and read their traces
- **Slides:** [gra.fan/gambitslides](https://gra.fan/gambitslides)
- **The Observability Gambit dataset:** [on Hugging Face](https://huggingface.co/datasets/nicolevdh/observability-gambit): 2,200 games, 78,744 agent moves and 22,272 positions
- **The Kaggle Game Arena games, graded:** [on Hugging Face](https://huggingface.co/datasets/nicolevdh/kaggle-game-arena-chess-graded): 946,931 moves and 631,813 positions graded with Stockfish
- **Raw recordings and analysis:** [gambit-data](https://github.com/nicolevanderhoeven/gambit-data)
- **The code:** [the repository](https://github.com/sonalgaud12/Observability-Gambit), Apache-2.0
- **The OpenTelemetry GenAI conventions work:** [#793](https://github.com/open-telemetry/semantic-conventions-genai/pull/793), [#857](https://github.com/open-telemetry/semantic-conventions-genai/pull/857) and [#858](https://github.com/open-telemetry/semantic-conventions-genai/pull/858) on semantic-conventions-genai, and [#611](https://github.com/open-telemetry/semantic-conventions-conformance/pull/611) on semantic-conventions-conformance
