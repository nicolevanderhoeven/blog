---
title: "The Observability Gambit"
date: 2026-11-01
weight: 90
summary: "Can OpenTelemetry traces predict when an LLM blunders? An LLM agent plays chess against Stockfish, and every move is a trace. A joint project with Sonal Gaud."
image: /assets/projects/observability-gambit-board.webp
repo: https://github.com/sonalgaud12/Observability-Gambit
talks:
  - title: "The Observability Gambit: Can Traces Predict When an LLM Blunders? (Open Source Summit Japan 2026)"
    url: /blog/20261207-observability-gambit-open-source-summit-japan/
tags: ["observability", "opentelemetry", "ai", "chess", "go"]
tech_stack:
  - "Go"
  - "OpenTelemetry"
  - "OpenTelemetry Collector"
  - "Stockfish"
  - "Grafana Tempo"
  - "ClickHouse"
  - "Prometheus"
  - "Grafana"
  - "Docker"
draft: false
---

**The Observability Gambit** asks one question: can OpenTelemetry traces predict when an LLM blunders? It is a joint project by me and [Sonal Gaud](https://github.com/sonalgaud12).

An LLM agent plays chess against [Stockfish](https://stockfishchess.org). Every move the agent makes is a trace, instrumented with the OpenTelemetry `gen_ai.*` semantic conventions. A second Stockfish grades each move at a fixed depth, which gives observability something it rarely has: an objective scoreboard. The analysis then asks whether the traces saw the blunder coming.

## Who it's for

Anyone curious about observing LLM agents, the OpenTelemetry GenAI conventions, or what telemetry can and can't tell you about the quality of an AI's decisions.

## What it does

- **One trace per move.** Each move records the agent's decision, its model calls, tool calls, and retries, and a separate grade from the second Stockfish.
- **A vendor-neutral pipeline.** An OpenTelemetry Collector sends traces, metrics, and events to Tempo, ClickHouse, and Prometheus, and Grafana ties them together.
- **A way to try it without an API key.** An offline mock model lets you rehearse the whole pipeline. Real runs work with any OpenAI-compatible endpoint, a local model on Ollama, or Claude.
- **Analysis.** It generates a report on whether the telemetry predicts blunders.

## How it's built

Everything is written in Go and runs locally with Docker.

## Data

The games and their grades are public, under CC BY 4.0:

- [observability-gambit](https://huggingface.co/datasets/nicolevdh/observability-gambit) on Hugging Face: 2,200 games, 78,744 agent moves and 22,272 positions.
- [kaggle-game-arena-chess-graded](https://huggingface.co/datasets/nicolevdh/kaggle-game-arena-chess-graded) on Hugging Face: Kaggle Game Arena chess moves graded with Stockfish, 946,931 moves and 631,813 positions.
- [gambit-data](https://github.com/nicolevanderhoeven/gambit-data) on GitHub: the raw recordings.

## Findings

I wrote up the results of the 2,200 games against Stockfish, which trace signals helped predict blunders, the check against Kaggle Game Arena games, and the OpenTelemetry GenAI contributions. It's in [The Observability Gambit: Telemetry, Difficulty and Evaluation as Predictors of LLM Chess Blunders](/blog/20261228-the-observability-gambit-telemetry-difficulty-and-evaluation-as-predictors-of-llm-chess-blunders/).

## The talk

Sonal and I presented the project at Open Source Summit Japan 2026 in Tokyo. The [slides](https://gra.fan/gambitslides) are on Grafana Play, and there's a [write-up](/blog/20261207-observability-gambit-open-source-summit-japan/).

## Links

- [Findings: The Observability Gambit: Telemetry, Difficulty and Evaluation as Predictors of LLM Chess Blunders](/blog/20261228-the-observability-gambit-telemetry-difficulty-and-evaluation-as-predictors-of-llm-chess-blunders/)
- [Source code on GitHub](https://github.com/sonalgaud12/Observability-Gambit)
- [Play and explore the game](https://gambit.gra.fan)
- [Slides on Grafana Play](https://gra.fan/gambitslides)
- [Dataset: observability-gambit](https://huggingface.co/datasets/nicolevdh/observability-gambit)
- [Dataset: kaggle-game-arena-chess-graded](https://huggingface.co/datasets/nicolevdh/kaggle-game-arena-chess-graded)
- [Raw recordings: gambit-data](https://github.com/nicolevanderhoeven/gambit-data)
