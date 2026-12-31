// Distance, bearing and alert level
const rad = d => d * Math.PI / 180;
function analyse(me, f) {
  const dLat = rad(f.lat - me.lat), dLon = rad(f.lon - me.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(me.lat)) * Math.cos(rad(f.lat)) * Math.sin(dLon / 2) ** 2;
  const km = 12742 * Math.asin(Math.sqrt(h));
  const y = Math.sin(dLon) * Math.cos(rad(f.lat));
  const x = Math.cos(rad(me.lat)) * Math.sin(rad(f.lat)) - Math.sin(rad(me.lat)) * Math.cos(rad(f.lat)) * Math.cos(dLon);
  const bearing = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  const vert = f.alt == null ? null : f.alt - me.alt; // metres; unknown counts as close
  const near = (d, v) => km <= d && (vert === null || Math.abs(vert) <= v);
  const level = near(5, 300) ? 'warning' : near(10, 600) ? 'caution' : 'traffic';
  return { ...f, km, bearing, vert, level };
}


if (typeof module !== 'undefined') module.exports = { analyse };
