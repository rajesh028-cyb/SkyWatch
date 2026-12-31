const assert = require('assert');
const { analyse } = require('./public/alerts');
const { parse } = require('./server/flights');
const me = { lat: 17, lon: 78, alt: 1000 };

assert.equal(analyse(me, { lat: 17.02, lon: 78, alt: 1100 }).level, 'warning');
assert.equal(analyse(me, { lat: 17.07, lon: 78, alt: 1500 }).level, 'caution');
assert.equal(analyse(me, { lat: 17.02, lon: 78, alt: 5000 }).level, 'traffic');
assert.equal(parse([['abc', 'AI1 ', '', 0, 0, 78, 17, 900, false, 100, 90, 0, null, null]])[0].id, 'AI1');
console.log('All tests passed');
