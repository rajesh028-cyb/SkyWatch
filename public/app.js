const $ = id => document.getElementById(id);
let busy = false;
function show(text, cls) { $('status').textContent = text; $('status').className = cls || ''; }
async function refresh() {
  if (busy) return;
  busy = true;
  try {
    const me = { lat: +$('lat').value, lon: +$('lon').value, alt: +$('alt').value };
    const r = await fetch(`/api/flights?lat=${me.lat}&lon=${me.lon}&demo=${$('demo').checked ? 1 : 0}`);
    const data = await r.json();
    if (!r.ok) throw new Error(data.error);
    const list = data.flights.map(f => analyse(me, f)).filter(f => f.km <= 20).sort((a, b) => a.km - b.km);
    drawRadar($('radar'), list);
    const level = ['warning', 'caution'].find(l => list.some(f => f.level === l));
    const msg = level === 'warning' ? 'Aircraft very close. Stay calm, look out, tell your instructor.'
      : level === 'caution' ? 'Aircraft nearby. Look out for it.'
      : list.length + ' aircraft reported within 20 km';
    const age = Math.round((Date.now() - data.time) / 1000);
    show((data.demo ? 'DEMO. ' : `Live data, ${age} s old. `) + msg, level);
    $('list').replaceChildren(...list.map(f => {
      const li = document.createElement('li');
      li.className = f.level;
      li.textContent = `${f.id}: ${f.km.toFixed(1)} km, bearing ${Math.round(f.bearing)}°, ` +
        (f.vert === null ? 'altitude unknown' : `${Math.round(Math.abs(f.vert))} m ${f.vert >= 0 ? 'above' : 'below'}`);
      return li;
    }));
  } catch (e) {
    drawRadar($('radar'), []); $('list').replaceChildren();
    show('NO TRAFFIC DATA: ' + e.message + '. Do not assume the sky is clear.', 'error');
  } finally { busy = false; }
}
$('gps').onclick = () => navigator.geolocation.getCurrentPosition(p => {
  $('lat').value = p.coords.latitude.toFixed(4); $('lon').value = p.coords.longitude.toFixed(4); refresh();
}, () => show('Location blocked. Type your position instead.', 'error'));
document.querySelectorAll('input').forEach(i => i.onchange = refresh);
refresh(); setInterval(refresh, 5000);
