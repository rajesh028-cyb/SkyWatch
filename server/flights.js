// Live data: OpenSky Network. Optional env: OPENSKY_ID, OPENSKY_SECRET
const cache = new Map();
let token = null, expires = 0;
async function authHeader() {
  const { OPENSKY_ID: id, OPENSKY_SECRET: secret } = process.env;
  if (!id || !secret) return {};
  if (Date.now() > expires) {
    const r = await fetch('https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token', {
      method: 'POST', body: new URLSearchParams({ grant_type: 'client_credentials', client_id: id, client_secret: secret }) });
    if (!r.ok) throw new Error('OpenSky login failed');
    const j = await r.json();
    token = j.access_token; expires = Date.now() + (j.expires_in - 60) * 1000;
  }
  return { Authorization: 'Bearer ' + token };
}
// Fake traffic circling the chosen position, for classroom demos
function demo(lat, lon) {
  const t = Date.now() / 1000, k = Math.cos(lat * Math.PI / 180);
  return [['DEMO1', 3, 0.02, 900], ['DEMO2', 8, -0.015, 1200], ['DEMO3', 15, 0.008, 3000]].map(([id, km, w, alt], i) => {
    const a = t * w + i * 2;
    return { id, alt, lat: lat + km * Math.cos(a) / 111, lon: lon + km * Math.sin(a) / (111 * k),
      heading: ((a * 180 / Math.PI + (w > 0 ? 90 : -90)) % 360 + 360) % 360 };
  });
}
function parse(states) {
  return (states || []).filter(s => s[5] != null && s[6] != null && !s[8]).map(s => ({
    id: (s[1] || '').trim() || s[0], lon: s[5], lat: s[6], alt: s[13] ?? s[7], heading: s[10] }));
}
async function getFlights(lat, lon, isDemo) {
  if (isDemo) return { demo: true, time: Date.now(), flights: demo(lat, lon) };
  const key = lat.toFixed(2) + ',' + lon.toFixed(2);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.fetched < 15000) return hit;
  const d = 0.3, dLon = d / Math.cos(lat * Math.PI / 180);
  const r = await fetch(`https://opensky-network.org/api/states/all?lamin=${lat - d}&lamax=${lat + d}&lomin=${lon - dLon}&lomax=${lon + dLon}`,
    { headers: await authHeader(), signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(r.status === 429 ? 'Daily data limit reached' : 'Flight data unavailable (' + r.status + ')');
  const j = await r.json();
  const out = { demo: false, time: j.time * 1000, fetched: Date.now(), flights: parse(j.states) };
  cache.set(key, out);
  return out;
}
module.exports = { getFlights, parse };
