# AI Document Summarizer ("Briefly")

A document summarizer that runs entirely in the browser, built as a portfolio piece by **Ahmad Nasir Sadiq** of [MercuReal Tech Solutions](https://mercurealtechsolutions.gt.tc).

Paste a proposal, meeting notes, or a report and get back a summary, key points, possible action items, and keywords — without the document ever leaving the device.

## What's inside

- **Paste or upload** `.txt` / `.md` documents, or try three built-in samples (business proposal, meeting notes, research abstract)
- **Extractive summarization** — sentences are scored by keyword frequency with a position bonus, then the best ones are reassembled in reading order
- **Adjustable length** — short, medium, or detailed summaries
- **Key points** — the five highest-scoring sentences at a glance
- **Action-item detection** — sentences containing commitments, deadlines, and decisions are flagged as a checklist
- **Keywords and stats** — top terms, word counts, compression percentage, and original reading time
- **Copy brief** — one click copies the whole output as formatted text

## Why extractive first

Every summary sentence comes from the source document, so nothing is invented — important for contracts and proposals. The pipeline (split → score → select → present) is structured so a language model can slot in for abstractive summaries, with this engine remaining as a fast, free, offline fallback. That hybrid pattern — deterministic where accuracy matters, generative where fluency matters — is how I build AI features for clients.

## Tech

React 19 · TypeScript · Vite · Tailwind CSS 4 · No backend, no API keys

## Run it

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Contact

Want AI features in your product? Email **sadiqahmadnasir7@gmail.com** or message on [WhatsApp](https://wa.me/2347083947529).
