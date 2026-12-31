const $ = id => document.getElementById(id);
let busy = false;
function show(text, cls) { $('status').textContent = text; $('status').className = `status-banner ${cls || 'clear'}`; }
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
    show((data.demo ? 'DEMO. ' : `Live data, ${age} s old. `) + msg, level || 'clear');
    $('traffic-count').textContent = String(list.length).padStart(2, '0');
    const items = list.map(f => {
      const li = document.createElement('li');
      li.className = `traffic-row ${f.level}`;

      const mark = document.createElement('span');
      mark.className = 'flight-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '✈';

      const copy = document.createElement('div');
      copy.className = 'flight-copy';
      const heading = document.createElement('div');
      heading.className = 'traffic-heading';

      const id = document.createElement('span');
      id.className = 'flight-id';
      id.textContent = f.id;
      const severity = document.createElement('span');
      severity.className = 'flight-level';
      severity.textContent = f.level === 'warning' ? 'Close' : f.level === 'caution' ? 'Nearby' : 'Traffic';
      heading.append(id, severity);

      const details = document.createElement('p');
      details.className = 'flight-details';
      details.textContent = `${f.km.toFixed(1)} km · ${Math.round(f.bearing)}° · ` +
        (f.vert === null ? 'altitude unknown' : `${Math.round(Math.abs(f.vert))} m ${f.vert >= 0 ? 'above' : 'below'}`);
      copy.append(heading, details);
      li.append(mark, copy);
      return li;
    });
    if (!items.length) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = 'No aircraft reported within 20 km.';
      items.push(empty);
    }
    $('list').replaceChildren(...items);
  } catch (e) {
    drawRadar($('radar'), []);
    $('traffic-count').textContent = '00';
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = 'Traffic details are unavailable right now.';
    $('list').replaceChildren(empty);
    show('NO TRAFFIC DATA: ' + e.message + '. Do not assume the sky is clear.', 'error');
  } finally { busy = false; }
}
$('gps').onclick = () => navigator.geolocation.getCurrentPosition(p => {
  $('lat').value = p.coords.latitude.toFixed(4); $('lon').value = p.coords.longitude.toFixed(4); refresh();
}, () => show('Location blocked. Type your position instead.', 'error'));
document.querySelectorAll('input').forEach(i => i.onchange = refresh);
refresh(); setInterval(refresh, 5000);
