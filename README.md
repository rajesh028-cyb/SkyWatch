# SkyWatch Trainer
Needs Node.js 18+. No npm install.

    npm test
    npm start      then open http://localhost:3000

Demo traffic is on by default; untick it for live OpenSky data (internet needed).
Anonymous access has a small daily limit. For more, create an API client on your
OpenSky account and set OPENSKY_ID and OPENSKY_SECRET. Research / non-commercial use only.


## Limits
Not certified avionics. Aircraft without a transponder or outside receiver coverage
do not appear, and data is delayed. Do not rely on it to avoid collisions.
