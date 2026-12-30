# Airline Tycoon

Run an airline on the real world map. Pick a home hub, buy aircraft, open routes between 1,000+ real airports, set fares, and grow to $1 billion net worth before you run out of cash.

Play: open `index.html` in a browser. It is a single self-contained file and works offline.

## How it plays
- Click a city, then a second city, to plan a route and pay the licence fee.
- Buy aircraft in the Fleet tab (or straight from a route panel) and assign them to routes. Each aircraft has seats, range and speed.
- Set the fare per route. Demand falls as fares rise; **Auto-price** finds the most profitable fare.
- Watch fuel prices, rival airlines, recessions, festivals and strikes. Take loans if you need to, but a month of negative cash means bankruptcy.

## Development
```
node build.js   # bundles src/ and vendor/ into index.html
```
`src/core.js` holds the economy and simulation (no DOM, testable in Node), `src/app.js` the map and UI. Map data is Natural Earth via `world-atlas`; rendering uses `d3-geo` and `topojson-client` (vendored).
