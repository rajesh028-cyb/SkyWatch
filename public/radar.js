// North-up radar, 20 km radius, student in the centre
const COLORS = { warning: '#ff6f7d', caution: '#f5bc54', traffic: '#70c4f2' };
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let radarCanvas;
let radarFlights = [];
let animationFrame = null;

function drawRadar(canvas, flights) {
  radarCanvas = canvas;
  radarFlights = flights;
  if (animationFrame === null) animationFrame = requestAnimationFrame(renderRadar);
}

function renderRadar(time) {
  const c = radarCanvas.getContext('2d');
  const s = radarCanvas.width, m = s / 2, radius = m - 42, scale = radius / 20;
  const sweepAngle = reducedMotion ? 0 : (time * 0.00016) % (Math.PI * 2);
  c.clearRect(0, 0, s, s);

  const bg = c.createRadialGradient(m, m, 12, m, m, radius + 24);
  bg.addColorStop(0, '#0b1116');
  bg.addColorStop(1, '#05090d');
  c.fillStyle = bg;
  c.beginPath();
  c.arc(m, m, radius + 24, 0, Math.PI * 2);
  c.fill();

  c.save();
  c.beginPath();
  c.arc(m, m, radius, 0, Math.PI * 2);
  c.clip();
  const sweep = c.createRadialGradient(m, m, 0, m, m, radius);
  sweep.addColorStop(0, 'rgba(82, 216, 194, .10)');
  sweep.addColorStop(1, 'rgba(82, 216, 194, .015)');
  c.fillStyle = sweep;
  c.beginPath();
  c.moveTo(m, m);
  c.arc(m, m, radius, sweepAngle - .55, sweepAngle);
  c.closePath();
  c.fill();
  c.restore();

  c.strokeStyle = 'rgba(87, 139, 165, .16)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(m, m - radius);
  c.lineTo(m, m + radius);
  c.moveTo(m - radius, m);
  c.lineTo(m + radius, m);
  c.stroke();

  for (const km of [5, 10, 15, 20]) {
    const ring = km * scale;
    c.beginPath();
    c.arc(m, m, ring, 0, Math.PI * 2);
    c.strokeStyle = km === 20 ? 'rgba(91, 158, 183, .6)' : 'rgba(79, 125, 151, .42)';
    c.lineWidth = km === 20 ? 1.6 : 1.2;
    c.stroke();
    c.font = '12px system-ui, sans-serif';
    c.textAlign = 'left';
    c.textBaseline = 'top';
    c.fillStyle = '#90aabd';
    c.fillText(km + ' km', m + 8, m - ring + 5);
  }

  for (let degrees = 0; degrees < 360; degrees += 30) {
    const angle = degrees * Math.PI / 180;
    const outer = radius + 1;
    const inner = radius - (degrees % 90 === 0 ? 9 : 5);
    c.beginPath();
    c.moveTo(m + Math.sin(angle) * inner, m - Math.cos(angle) * inner);
    c.lineTo(m + Math.sin(angle) * outer, m - Math.cos(angle) * outer);
    c.strokeStyle = 'rgba(129, 173, 194, .55)';
    c.lineWidth = 1;
    c.stroke();
  }

  c.font = '700 12px system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#b7d0de';
  c.fillText('N', m, 20);
  c.fillStyle = '#7390a2';
  c.fillText('E', m + radius + 19, m);
  c.fillText('S', m, m + radius + 19);
  c.fillText('W', m - radius - 19, m);

  c.beginPath();
  c.arc(m, m, 13, 0, Math.PI * 2);
  c.fillStyle = 'rgba(82, 216, 194, .12)';
  c.fill();
  drawAircraft(c, m, m, 0, '#dffaf5', .68, 0, false);
  c.font = '700 9px system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'top';
  c.fillStyle = '#9edfd5';
  c.fillText('YOU', m, m + 16);

  for (const flight of radarFlights) {
    const bearing = flight.bearing * Math.PI / 180;
    const x = m + Math.sin(bearing) * flight.km * scale;
    const y = m - Math.cos(bearing) * flight.km * scale;
    const color = COLORS[flight.level] || COLORS.traffic;
    const phase = reducedMotion ? 0 : time * .004;
    drawAircraft(c, x, y, flight.heading || 0, color, 1, phase, flight.level === 'warning');

    const labelOnLeft = x > s - 105;
    const labelX = x + (labelOnLeft ? -16 : 16);
    c.font = '700 12px system-ui, sans-serif';
    c.textAlign = labelOnLeft ? 'right' : 'left';
    c.textBaseline = 'middle';
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.strokeStyle = '#05090d';
    c.strokeText(flight.id, labelX, y);
    c.fillStyle = '#e6f0f5';
    c.fillText(flight.id, labelX, y);
  }

  if (reducedMotion || !radarCanvas.isConnected) {
    animationFrame = null;
  } else {
    animationFrame = requestAnimationFrame(renderRadar);
  }
}

function drawAircraft(c, x, y, heading, color, size, phase, alert) {
  c.save();
  c.translate(x, y);
  c.rotate(heading * Math.PI / 180);
  if (alert) {
    const pulse = 15 + Math.sin(phase) * 2;
    c.beginPath();
    c.arc(0, 0, pulse, 0, Math.PI * 2);
    c.strokeStyle = color;
    c.globalAlpha = .25 + (Math.sin(phase) + 1) * .1;
    c.lineWidth = 1.5;
    c.stroke();
  }
  c.scale(size, size);
  c.shadowColor = color;
  c.shadowBlur = alert ? 12 : 7;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, -14);
  c.lineTo(2.2, -3.5);
  c.lineTo(10.5, 1.1);
  c.lineTo(10.5, 3.7);
  c.lineTo(2.7, 2.2);
  c.lineTo(2.1, 8.1);
  c.lineTo(5, 10.1);
  c.lineTo(5, 11.8);
  c.lineTo(0, 10.7);
  c.lineTo(-5, 11.8);
  c.lineTo(-5, 10.1);
  c.lineTo(-2.1, 8.1);
  c.lineTo(-2.7, 2.2);
  c.lineTo(-10.5, 3.7);
  c.lineTo(-10.5, 1.1);
  c.lineTo(-2.2, -3.5);
  c.closePath();
  c.fill();
  c.restore();
}
