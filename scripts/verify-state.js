'use strict';
// Vérifie l'état du service en cours d'exécution.
// Usage : BASE_URL=http://localhost:8080 node scripts/verify-state.js <vulnerable|remediated>
//   vulnerable : réussit uniquement si le runtime est une version de Node.js affectée (état initial, main).
//   remediated : réussit uniquement si le runtime est une version corrigée (>= 22.23.4, 24.22.1 ou 26.12.1).
const { statut } = require('../src/info');

const BASE = process.env.BASE_URL || 'http://localhost:8080';
const attendu = process.argv[2];
if (!['vulnerable', 'remediated'].includes(attendu)) {
  console.error('Usage : verify-state.js <vulnerable|remediated>');
  process.exit(2);
}

(async () => {
  let echecs = 0;
  const ok = (m) => console.log(`ok   ${m}`);
  const ko = (m) => { console.log(`FAIL ${m}`); echecs += 1; };
  let v;
  for (let i = 0; i < 60 && !v; i += 1) {
    try { v = await (await fetch(`${BASE}/version`)).json(); } catch { await new Promise((r) => setTimeout(r, 1000)); }
  }
  if (!v) { console.log('Service indisponible'); process.exit(1); }
  console.log(`runtime : ${JSON.stringify(v)}`);
  const etat = statut(v.node);
  const voulu = attendu === 'vulnerable' ? 'vulnérable' : 'corrigé';
  if (etat === voulu) ok(`Node.js ${v.node} : ${etat}`); else ko(`Node.js ${v.node} : ${etat} (attendu : ${voulu})`);
  // L'état annoncé par l'application doit correspondre à celui calculé ici.
  if (v.etat === etat) ok('état annoncé par /version cohérent'); else ko(`/version annonce ${v.etat}`);
  // Information : la version de Brotli embarquée recoupe l'avis (non bloquant).
  console.log(`info Brotli ${v.brotli} : ${v.etat_brotli}`);
  process.exit(echecs === 0 ? 0 : 1);
})();
