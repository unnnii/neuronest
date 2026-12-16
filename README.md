# NeuroNest website

A static, five-page site for the NeuroNest concept: a speculative maternal implant that would follow a baby's brain development before birth, with a clinician and the mother always deciding together.

The original Claude artifact (`~/Downloads/NeuroNest_ Before the first breath.html`) is kept untouched. This folder is the proper website built from it.

## Pages

- `index.html` — hero with the live brain-scan bay, the idea, the four-step care loop (interactive tabs), evidence and limits, and a closing statement.
- `how-it-works.html` — the care loop in detail with instrument diagrams, an explainer, and a questions section.
- `biofoundry.html` — a presentation-style deck for the furthest edge of the concept: a subdermal bio-foundry that would scan transcription and folding, steer nanobots across the placenta, repair structure and wiring, then dissolve. Arrow keys, buttons and dots move between slides.
- `body-map.html` — a cross-section of the mother and the fetus with the nanobot route drawn in place. Six stage tabs (survey, deploy, cross, repair, confirm, dissolve) move the swarm, flag the repair sites and rewrite the readout; a play button runs the sequence.
- `demo.html` — an interactive scan simulator: change the gestational week, switch to a flagged scenario, toggle sensing channels, and make a simulated clinician decision.

## Run it

No build step is needed. Open `index.html` directly in a browser, or serve the folder:

```bash
cd neuronest
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Structure

```
assets/
  css/styles.css      design tokens, layout, components, responsive and reduced-motion rules
  js/scan.js          canvas brain + scanner beam (lateral brain drawing, pause/play, reduced motion)
  js/site.js          mobile menu, care-loop tabs, scan controls, year
  js/bodymap.js       body map stages, autoplay and the nanobot path animation
  js/deck.js          slide deck navigation for biofoundry.html (buttons, dots, arrow keys, deep links)
  js/demo.js          simulator state and readout for demo.html
  fonts/              self-hosted Bricolage Grotesque, Instrument Sans, IBM Plex Mono (latin subsets)
  img/favicon.svg     favicon
```

## Notes

- Everything shown in the scan bay is an illustrative simulation. There is no patient data, and none of the readouts are clinical measurements.
- The site works without tracking, cookies, analytics or external CDNs. Fonts are served locally.
- Motion respects `prefers-reduced-motion`; the scan renders as a still, fully lit frame and the pause control is removed.
- The care-loop tabs and mobile menu need JavaScript; the copy, diagrams and FAQ remain readable without it.
- Fonts are distributed under the SIL Open Font License (Bricolage Grotesque, Instrument Sans, IBM Plex Mono).
