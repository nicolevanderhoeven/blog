---
title: "The Observability Gambit at Open Source Summit Japan"
date: 2026-12-07T00:00:00+00:00
draft: false
tags: ["observability", "opentelemetry", "ai", "chess", "open source summit", "speaking", "tokyo"]
---

Today I gave my talk **The Observability Gambit: Can Traces Predict When an LLM Blunders?** at Open Source Summit Japan in Tokyo. It was in the Main Hall, from 15:40 to 16:20 JST, and I gave it together with my mentee and co-presenter [Sonal Gaud](https://github.com/sonalgaud12).

{{< youtube jLAEidpfwxE >}}

![Nicole van der Hoeven and Sonal Gaud at the Open Source Summit Japan lectern, with The Observability Gambit title slide on the big screen](/assets/20261207-oss-japan-01-stage.jpg)

## The project

The Observability Gambit asks one question: can OpenTelemetry traces predict when an LLM blunders? An LLM agent plays chess against Stockfish, and every move it makes is a trace, instrumented with the OpenTelemetry `gen_ai.*` semantic conventions. A second Stockfish grades each move, which gives us an objective scoreboard that observability rarely has. Then we ask whether the traces saw the blunder coming.

For the full write-up of how it's built, see the [Observability Gambit project page](/projects/observability-gambit/).

## What the talk covered

I walked through the pipeline, showed real games where a model blundered, and then looked at what the data says. On contested moves, we tested whether the position, Stockfish's difficulty rating, and the telemetry from the trace (latency and reasoning tokens) could predict a blunder.

The pooled out-of-fold AUC for predicting a blunder:

| Signals | AUC |
| --- | --- |
| Position alone | 0.690 |
| + Stockfish difficulty | 0.782 |
| + latency | 0.805 |
| + reasoning tokens | 0.805 |

So, what predicts a blunder best? All three together: context, evaluation, telemetry.

![Nicole van der Hoeven and Sonal Gaud smiling at the Open Source Summit Japan lectern](/assets/20261207-oss-japan-02-speakers.jpg)

## Links

- [Findings write-up: The Observability Gambit: Telemetry, Difficulty and Evaluation as Predictors of LLM Chess Blunders](/blog/20261228-the-observability-gambit-telemetry-difficulty-and-evaluation-as-predictors-of-llm-chess-blunders/)
- [Recording: The Observability Gambit: Can Traces Predict When an LLM Blunders? - N. van der Hoeven & S. Gaud](https://www.youtube.com/watch?v=jLAEidpfwxE), on the Linux Foundation's YouTube channel
- [Slides](https://gra.fan/gambitslides), on Grafana Play
- [Observability Gambit project page](/projects/observability-gambit/)
- [Play and explore the game](https://gambit.gra.fan)
- [Source code on GitHub](https://github.com/sonalgaud12/Observability-Gambit)
- [Observability Gambit dataset](https://huggingface.co/datasets/nicolevdh/observability-gambit) on Hugging Face: 2,200 games, 78,744 agent moves and 22,272 positions, CC BY 4.0
- [Kaggle Game Arena chess, graded](https://huggingface.co/datasets/nicolevdh/kaggle-game-arena-chess-graded) on Hugging Face: Kaggle Game Arena chess moves graded with Stockfish, 946,931 moves and 631,813 positions, CC BY 4.0
- [gambit-data](https://github.com/nicolevanderhoeven/gambit-data), the raw recordings
