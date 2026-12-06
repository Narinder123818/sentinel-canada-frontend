# Sentinel Canada — AI early warning for climate disasters

**Predict the disaster. Protect people. Act before the damage.**

Sentinel Canada is a web dashboard that warns Canadian communities about wildfires, floods, severe storms and extreme heat before they hit. It combines satellite, weather and river data with AI risk forecasting and shows the result on a live map.

AML 3303 Software Tools and Emerging Technologies · Group 5 "Ctrl C + Ctrl V" · Lambton College, Fall 2026

## Features

- **Live map of Canada** with pulsing alerts for four hazards (wildfire, flood, storm, heat)
- **Region picker** on first visit (BC/Yukon, Prairies, Ontario/Quebec, Atlantic, North); the map flies to the region
- **Guided alert tour**: "Now showing: alert 1 of N" with Previous/Next buttons and arrow keys, risk score, impact time, people at risk, what to do now, and directions
- **Region stats**: headline numbers, 24-hour alert activity, alerts by level, top 5 highest-risk communities
- **AI forecast**: 7-day risk chart with an uncertainty band and warning threshold, plus "Why the AI flagged this" factor contributions
- **Ask Sentinel chat assistant (RAG)**: answers questions about active alerts, alert levels, the AI forecast and how to prepare for wildfires, floods, storms and heat, with sources
- **Hazard filters**, a 72-hour readiness checklist (saved in the browser) and an alert sign-up form
- Works on phones and desktops

## Run it

Open the folder in VS Code and use the **Live Server** extension: right-click `index.html` → **Open with Live Server**.

The site uses a real dark Leaflet map when map tiles can load. Where they can't, it falls back to a built-in schematic map of Canada.

## Project structure

```
index.html      page structure
css/style.css   all styling
js/data.js      sample alerts + the API function (the only file to change for live data)
js/map.js       Leaflet map and schematic fallback map
js/app.js       panel, tabs, tour, stats, forecast, checklist, form
```

## Connecting live data

All data comes from `API.getAlerts()` in `js/data.js`. Replace the sample data with a call to the backend:

```javascript
getAlerts: () => fetch('https://<backend>/api/alerts').then(r => r.json())
```

Each alert needs: `id, type, name, place, region, lon, lat, sev (1-4), score (0-100), leadH, pop, hAgo`. Optional: `trend` (7 risk values) and `drivers` (model feature contributions).

## Ask Sentinel chat assistant

The chat (`js/chat.js`) runs in two modes:

- **Demo mode (default):** retrieves the best-matching passages from the knowledge base in `js/knowledge.js` (BM25-style keyword search) and answers questions about the live alerts directly from the alert data.
- **AI mode:** set `CHAT_API_URL` at the top of `js/chat.js` to the team's RAG backend (LangGraph + Claude + vector store). The site sends `POST { question, history }` and expects `{ answer, sources: [{ title, url? }] }`. If the backend is unreachable, the chat falls back to demo mode.

The passages in `js/knowledge.js` can be loaded into the backend's vector store so both modes answer from the same content.

## Planned data sources

NASA FIRMS fire hot spots · Canadian Wildland Fire Information System · Environment and Climate Change Canada weather · Water Survey of Canada river levels

> Alerts shown in this prototype are sample data, not real warnings. For official alerts, follow Alert Ready and local authorities.
