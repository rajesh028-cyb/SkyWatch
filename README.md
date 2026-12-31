# SkyWatch Trainer
Needs Node.js 18+. No npm install.

    npm test
    npm start      then open http://localhost:3000

Demo traffic is on by default; untick it for live OpenSky data (internet needed).
Anonymous access has a small daily limit. For more, create an API client on your
OpenSky account and set OPENSKY_ID and OPENSKY_SECRET. Research / non-commercial use only.

## Team parts (unzip all four into the same folder)
1. Server: package.json, server/server.js, README.md
2. Flight data: server/flights.js
3. Alerts, testing and radar: public/alerts.js, test.js, public/radar.js
4. User interface: public/index.html, style.css, app.js

## Limits
Not certified avionics. Aircraft without a transponder or outside receiver coverage
do not appear, and data is delayed. Do not rely on it to avoid collisions.
