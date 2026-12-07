// Paket Geld & Finanzen, Rangliste, Weiter-Recht, keine Auto-Close-Zeile mehr.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const cards = require('../config/cards.json');
const { rangliste, darfWeiter } = require('../lib/spielhilfe');

const fin = [...cards.question, ...cards.action].filter(c => (c.tags || []).includes('finanzen'));
assert.ok(cards.packs.some(p => p.id === 'finanzen' && p.name === 'Geld & Finanzen'), 'Paket fehlt');
assert.ok(fin.length >= 20 && fin.length <= 30, 'Kartenzahl ' + fin.length);
assert.ok(fin.some(c => c.question) && fin.some(c => c.text), 'Fragen und Aktionen');
for (const c of fin) {
  const blob = JSON.stringify(c);
  assert.ok(!/€|%/.test(blob), c.id + ' enthält einen Betrag oder Prozentsatz');
  assert.strictEqual((c.tags || []).includes('finanzen'), true);
}
const label = /^(\d+) (Felde?r?) (vor|zurück)|^(\d+) Runden? aussetzen/;
for (const c of cards.action.filter(c => (c.tags || []).includes('finanzen'))) {
  const m = c.effectLabel.match(label);
  const exp = /noch einmal würfeln/i.test(c.effectLabel) ? { type: 'extraTurn' } : m[4] ? { type: 'skip', turns: +m[4] } : { type: 'move', steps: (m[3] === 'vor' ? 1 : -1) * +m[1] };
  assert.deepStrictEqual(c.effect, exp, c.id);
}

const rank = rangliste([
  { id: 'a', name: 'Cem', pos: 12 },
  { id: 'b', name: 'Anna', pos: 40 },
  { id: 'c', name: 'Ben', pos: 40 },
  { id: 'd', name: 'Dora', pos: 3 },
]);
assert.deepStrictEqual(rank.map(r => r.name + ':' + r.place + '@' + r.pos), ['Anna:1@40', 'Ben:1@40', 'Cem:3@12', 'Dora:4@3']);

assert.strictEqual(darfWeiter({ host: true, amZug: false, paused: true }), true, 'Host auch bei Pause');
assert.strictEqual(darfWeiter({ host: true, amZug: false, paused: false }), true, 'Host wenn Person offline');
assert.strictEqual(darfWeiter({ host: false, amZug: true, paused: false }), true, 'Person am Zug');
assert.strictEqual(darfWeiter({ host: false, amZug: true, paused: true }), false, 'Pause blockt die Person');
assert.strictEqual(darfWeiter({ host: false, amZug: false, paused: false }), false, 'andere Person');

const root = path.join(__dirname, '..');
const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
const host = fs.readFileSync(path.join(root, 'public/host.html'), 'utf8');
const player = fs.readFileSync(path.join(root, 'public/player.html'), 'utf8');
assert.ok(!/later\(r\.cardDisplayMs/.test(server), 'Auto-Close-Timer noch da');
assert.ok(server.includes('host:continueAction') && server.includes('action:continue'), 'Weiter-Ereignisse');
assert.ok(host.includes('id="scorebar"') && host.includes('host:continueAction') && host.includes('Gesamtansicht'), 'Host-Ansicht');
assert.ok(player.includes('function miniRank') && player.includes('action:continue'), 'Handy');
assert.ok(fs.readFileSync(path.join(root, 'public/city3d/stadt.js'), 'utf8').includes('function setOverview'), '3D-Gesamtansicht im Bundle');
assert.ok(fs.readFileSync(path.join(root, 'public/board.js'), 'utf8').includes('setOverview'), '2D-Gesamtansicht');

console.log('KURS-TEST OK:', fin.length, 'Karten im Paket Geld & Finanzen');
