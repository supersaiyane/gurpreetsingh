# Gurpreet Singh · Human + AI agent

An alternative portfolio on the `design/human-and-agent` branch. Open `index.html` directly or run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open [the local site](http://127.0.0.1:8000/). No build step, API key or live infrastructure is needed.

## What to try

- Hover over Gurpreet or the robot, or tab to either figure. On touch screens both labels start visible. Tap to isolate a label, then tap again to show both.
- Choose a failure in the incident lab. Read the proposed action, approve it and reset the example. The data and outcomes are simulated entirely in the browser.
- Open “Ask AI about me” to inspect, edit or copy the question. Selecting an assistant opens its website with the prompt in the URL. No external assistant is contacted on page load.

## Editing

The page uses `assets/css/duo.css`, `assets/js/duo.js` and `assets/img/human-agent.webp`. The illustration is AI-generated from Gurpreet’s existing portfolio photos. If replacing it, adjust both clip paths and the label positions in the stylesheet. Keep the composition top-aligned, with the human on the right.

The existing Pages workflow runs on pushes to main or by manual dispatch. This design branch does not replace the published homepage. Update the source and prompt links if the branch is renamed or merged.
