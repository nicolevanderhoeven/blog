---
title: "Quillgrep"
date: 2026-11-01
weight: 70
summary: "Ask questions about your Obsidian vault with private, local AI. Your notes never leave your computer, and every answer cites the notes it came from."
repo: https://github.com/nicolevanderhoeven/quillgrep
tags: ["obsidian", "local-ai", "privacy", "mcp", "ollama"]
tech_stack:
  - "Python"
  - "Ollama"
  - "Open-weight models"
  - "Model Context Protocol (MCP)"
  - "Obsidian"
draft: false
---

**Quillgrep** lets you ask questions about your [Obsidian](https://obsidian.md) vault in plain language. It builds a search index on your own machine and answers with an open-weight AI model that runs locally, so your notes never leave your computer. Every answer cites the notes it came from.

It is an early release (version 0.1): a command-line tool for macOS, Linux, and Windows that needs a local [Ollama](https://ollama.com) install. A point-and-click app and an Obsidian plugin are on the roadmap.

## Who it's for

People who keep a lot of notes and want AI search over them without uploading them to a cloud service.

## What it does

- **Answers with citations.** Ask a question and get an answer that points back to the notes behind it.
- **Read-only.** It opens your vault read-only and never changes your notes.
- **Local by default.** Indexing, search, and answers all happen on your computer. There is no telemetry, no account, and no cloud service.
- **A go-between for bigger models.** Through an [MCP](https://modelcontextprotocol.io) server, tools such as Claude can ask Quillgrep a question. Your local model reads the notes, and only a short written summary goes back. You choose which folders are off limits, and every request is written to a local audit log.

## How it's built

A Python command-line tool that indexes your vault, uses local models served by Ollama for search and answers, and exposes an MCP server.

## Links

- [Source code and README on GitHub](https://github.com/nicolevanderhoeven/quillgrep)
