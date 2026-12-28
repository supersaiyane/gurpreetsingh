# Gurpreet Singh · Reliability and AI operations

Portfolio V4 extends `design/portfolio-v3` at `8f353b4`. Open `index.html` directly. The portrait, controls, simulations and recorded results work offline. Publishing this branch does not replace the main site.

## Portfolio V4

Choose an audience in the introduction for suggested links and a starting exercise. The full page remains available. Link directly to #studio, #people, #incident, #centre or #radar. The leadership and incident exercises are fictional. The design studio uses illustrative monthly unit costs and capacity assumptions, not vendor pricing or guaranteed availability. Career stories are first-person accounts.

The command centre shows the pinned test snapshots separately from public GitHub activity. It refreshes repository metadata and releases when opened on a hosted page. Local files use the embedded snapshot until you press Refresh GitHub. Offline and rate-limited visitors retain the snapshot. No credentials are required. Private repositories are excluded from metadata requests.

V4 uses assets/css/explore.css and assets/js/explore.js. Use python3 tools/standalone.py to produce Gurpreet-Portfolio-V4.html with local scripts, styles, images, the resume and the test script embedded.

## Existing features

The page is static. Serve the repository root or open `index.html` locally. Keep `Gurpreet-Singh-Resume.pdf` alongside the page. The career timeline and awards are first-person accounts. Architecture diagrams summarize public projects and are separate from employer environments. The project filter starts with four featured entries. All nine entries and all three designs remain available without JavaScript.

## Explore the site

- Hover, tab or tap to identify the human and the AI agent.
- **Ongoing work** introduces Keel and the Sentinel OS desktop prototype separately from the public repositories.
- Choose **Test results** and switch projects. Auto-Agent has three distinct runs. Download results saves all the records for the selected project as JSON.
- Try the incident lab or compare adaptive and round-robin routing in the Gateway lab. Both use illustrative browser data. Neither lab operates a cluster or sends inference requests.
- Open the case studies to inspect failover, a faulty test assumption and the half-open breaker question.
- “Ask AI about me” lets you edit or copy the prompt before opening an assistant. No assistant is contacted when the page loads.

## Verify the evidence

[Auto-Agent](https://github.com/supersaiyane/auto-agent-k8s/blob/81d07444a93b3763df19c320ce5d7537beb818f2/tasks/STATUS.md) records local tests on 17 December 2026. Option 49 measured detection and recovery, option 51 ran the regression suite and option 52 measured queue delay and recovery on unchanged pods. Each number belongs to its original run.

[Gateway](https://github.com/supersaiyane/smart_llm_gateway/tree/32b93180b825df4e7938ecb068eab81858df67ee) uses the actual router and breaker code with fixed latency inputs, simulated time and an in-memory Redis substitute. The output counts first-place rankings, with 100 decisions per phase. The two availability checks are sequential. Testing concurrent clients, live Ollama inference and production service levels remains separate work.

[Keel](evidence/keel.json) summarizes the author’s private 28 September 2026 integration walkthrough. Three synthetic alerts mapped to two distinct incidents on a running lab stack. Six audit stages per incident include the decision to hold remediation. The run used deterministic analysis and executed no repairs. Public downloads contain aggregate results and anonymized incident labels. No private logs or repository access are required.

From the portfolio root with Python 3.9+ and Git, use local clones of the projects. The Gateway files must match the linked revision and the Auto-Agent history must contain the linked commit.

```sh
python3 -I evidence/check_gateway.py ../smart_llm_gateway > gateway-check.local.json
diff -u evidence/gateway.json gateway-check.local.json
python3 evidence/build.py ../auto-agent-k8s --check
```

To refresh the embedded snapshot, review the revision pins, dates, metrics and explanatory copy together, then run the last command without `--check`. The script reads only the pinned report and the reviewed Gateway and Keel JSON files. It does not publish new runs automatically.

## Maintain the page

The original portrait and incident interactions use `assets/css/duo.css` and `assets/js/duo.js`. The reporting interface and Gateway demo use `assets/css/results.css` and `assets/js/results.js`. The portrait is an AI illustration based on Gurpreet’s photos. Check the two interactive outlines when replacing the picture.

The footer, evidence links and AI prompt reference `design/portfolio-v4`. Review those links before a branch rename or merge.

## Check V4

Run `node tools/check-v4.cjs Gurpreet-Portfolio-V4.html` with Node.js and jsdom available after building the standalone file. The test exercises audience paths, studio controls, leadership and incident decisions, radar links, downloads and V3 project controls. It uses mock GitHub responses and a simulated network failure. It does not send requests or test visual layout.
