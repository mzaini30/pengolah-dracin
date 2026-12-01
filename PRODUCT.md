# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Inferred (user instructed to build complete features first for review): Vite + React + TypeScript + vanilla CSS design tokens, client-side persistence via localStorage and JSON import/export (no backend required).

## Users

Inferred from brief: Indonesian AI short-drama ("dracin" / Chinese vertical & cinematic drama) creators, script-to-video storytellers, and prompt engineers who turn story ideas, synopses, or scripts into frame-by-frame image and video AI prompts.

## Product Purpose

Process dracin stories, characters, locations, and shot breakdowns into production-ready, platform-tailored prompts that users can copy directly into external AI image generators (Midjourney, Flux, Whisk/ImageFX, Seedream, Ideogram) and AI video generators (Kling, Veo, Hailuo/MiniMax, Runway, Wan, Seedance).

## Positioning

Unlike generic single-box prompt writers, this studio enforces dracin-specific continuity—locking character traits, costumes, era props, 9:16/16:9 framing, and paired Start-Frame Image + Image-to-Video Motion prompts across an entire multi-shot episode with per-shot copy tracking.

## Operating Context

- Users work in Indonesian (or mixed ID/EN/CN drama terms) and need clean English cinematic prompts tailored to external generator syntax.
- Typical workflow: start from a blank workspace -> create a Dracin Project (series) with genre, visual style, and target AI generators -> define shared Character Bible & Location Sets at the project level -> create multiple Episodes (EP 01, EP 02, EP 03...) under that project -> process each episode's script into shots -> fine-tune framing & camera motion -> copy paired Image + Video prompts and track completion per episode.
- Works 100% locally out of the box with preloaded dracin sample projects and deterministic bilingual trope/cinematography compilation; optional BYOK LLM enhancement may be configured by the user in browser storage.

## Capabilities and Constraints

- Confirmed from brief: web-based dracin processor & prompt generator; copyable prompts for both AI image generators and AI video generators; complete feature set ready for user inspection.
- Inferred capabilities: multi-project workspace (localStorage + JSON export/import), Story/Script Beat Parser (Indonesian-friendly), Character Consistency Bible, Location Set Manager, Shot-by-Shot Storyboard, Dual Platform-Aware Prompt Compiler (Image + Video + Negative + Dialogue/Audio cues), Copy Status Tracker, Batch Copy & Markdown/CSV/TXT Export, Dracin Trope & Camera Preset Bank.
- Undecided / pending user check: preferred stack confirmation, exact primary AI generator defaults, and whether direct API-based generation (beyond copy-paste prompt workflow) is wanted later.

## Evidence on Hand

- Greenfield project in `D:\pengolah-dracin`; all sample dracin projects and preset recipes are synthetic demonstration data authored for immediate testing.

## Product Principles

- Copy speed and clarity first: every prompt output is one click away from the clipboard, clearly marked when copied, and formatted for the target generator.
- Continuity over one-off prompts: characters, outfits, and sets flow automatically into shots so multi-shot dracin episodes stay visually consistent.
- Bilingual input, production-ready output: accept natural Indonesian story/action notes and compile precise English visual and motion cinematography prompts.
- Complete local autonomy: zero login or API key gates; everything works offline/in-browser immediately.
