// North-up radar, 20 km radius, student in the centre
const COLORS = { warning: '#ff4d5e', caution: '#ffc233', traffic: '#7fd4ff' };
function drawRadar(canvas, flights) {
  const c = canvas.getContext('2d'), s = canvas.width, m = s / 2, scale = (m - 30) / 20;
  c.clearRect(0, 0, s, s);
  c.strokeStyle = '#35516b'; c.fillStyle = '#9fb6cc'; c.font = '20px sans-serif'; c.lineWidth = 2;
  for (const km of [5, 10, 20]) {
    c.beginPath(); c.arc(m, m, km * scale, 0, 7); c.stroke();
    c.fillText(km + ' km', m + 6, m - km * scale + 22);
  }
  c.fillText('N', m - 7, 22);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(m, m, 8, 0, 7); c.fill();
  for (const f of flights) {
    const a = f.bearing * Math.PI / 180;
    const x = m + Math.sin(a) * f.km * scale, y = m - Math.cos(a) * f.km * scale;
    c.save(); c.translate(x, y); c.rotate((f.heading || 0) * Math.PI / 180);
    c.fillStyle = COLORS[f.level];
    c.beginPath(); c.moveTo(0, -14); c.lineTo(10, 11); c.lineTo(-10, 11); c.fill(); c.restore();
    c.fillStyle = '#fff'; c.fillText(f.id, x + 14, y + 6);
  }
}
