// Kleine, testbare Helfer für Rangliste und Aktionskarten.
// Die Spiellogik bleibt in server.js, hier steht nur die Entscheidung.

function rangliste(players) {
  const list = (players || []).map((p) => ({
    id: p.id,
    name: p.name,
    pos: p.pos | 0,
    figure: p.figure,
    color: p.color,
    connected: p.connected !== false,
  }));
  list.sort((a, b) => b.pos - a.pos || String(a.name).localeCompare(String(b.name), 'de'));
  list.forEach((p, i) => {
    p.place = i > 0 && p.pos === list[i - 1].pos ? list[i - 1].place : i + 1;
  });
  return list;
}

// Die Spielleitung darf immer weiter, auch bei Pause und wenn die Person
// am Zug offline ist. Sonst bliebe die Karte offen. Die Person am Zug
// (bei einem Team jedes Handy dieser Figur) darf weiter, solange nicht pausiert.
function darfWeiter(opts) {
  if (!opts) return false;
  if (opts.host) return true;
  if (opts.paused) return false;
  return !!opts.amZug;
}

module.exports = { rangliste, darfWeiter };
