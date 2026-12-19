---
name: cartoon-art-direction
description: Art direction for the educational stick-man channel (ocean depth, space, earth core, timelines). Use before creating, ordering or changing ANY visual asset, background plate, creature, prop or UI element, and when writing image-generation prompts.
---

# Cartoon art direction

The look is a rich, painterly illustrated cartoon world with a simple black-outlined stick-man presenter. Not flat
geometric shapes, not photorealism, not generic 3D.

## Read first, every time
1. `docs/VISUAL_STYLE_GUIDE.md` (permanent spec) and the three images in `docs/visual-references/`. If they disagree, the images win.
2. Approved assets are locked (`docs/VISUAL_APPROVAL_WORKFLOW.md`). Reuse them; never restyle them.

## Art approach (decided from the ChatGPT prototype and Josh's reference boards)
- **Backgrounds, creatures and props are illustrated plates** (generated or drawn art), not code-drawn primitives.
  Code-drawn SVG looked flat next to the prototype. Plates carry richness; code carries motion, UI and accuracy.
- **Characters are rigs**: separable parts (body, tail, fins, flippers, eyes) so each moves independently.
- Layers per scene: sky/water gradient, far, mid, near, foreground framing, light rays, particles. Parallax needs them separate.
- Plates are made as separate transparent PNGs (or a #00FF00 key background that is keyed out). One consistent prompt
  style block is repeated in every request (see the "ChatGPT image request list" doc) so the set matches.
- Zones get darker and cooler with depth: sunlight (bright turquoise), twilight (deep blue/indigo), midnight (near black, bioluminescence).

## Hard rules
- Stick-man: black outline, never redesigned without Josh's explicit permission; accessories are overlays.
- Creatures: no thick black outlines, soft painterly shading, species-accurate silhouettes and colours.
- Fonts: Fredoka for headings and numbers, Nunito for labels. UI is glossy and illustrated (capsule depth scale, pill counters, tabbed panels), never a corporate dashboard.
- Original characters only. No Roblox, Minecraft or anime IP, no real-person likeness.
- Generated images: show every one to Josh in a contact sheet for approval BEFORE it enters a video. Quote cost first for paid generators. Only Higgsfield credits (and a Gemini key he supplies) are pre-authorised.

## Process for a new asset
1. State the asset, where it appears and which reference it follows.
2. Prototype one, render a preview, compare side by side with the references, list inconsistencies, fix.
3. Ask Josh to approve, then lock it and log it.
Finish with `visual-quality-control`.
