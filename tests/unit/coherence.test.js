'use strict';
// La version de Node.js est épinglée à plusieurs endroits (Dockerfile, .nvmrc, engines).
// Ce test garantit que le runtime réellement exécuté reste cohérent avec les fichiers du projet.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const racine = path.join(__dirname, '..', '..');
const runtime = process.versions.node.split('.').map(Number);

test('.nvmrc : même ligne majeure que le runtime', () => {
  const nvmrc = fs.readFileSync(path.join(racine, '.nvmrc'), 'utf8').trim().replace(/^v/, '');
  assert.equal(Number(nvmrc.split('.')[0]), runtime[0], `.nvmrc (${nvmrc}) != runtime (${process.versions.node})`);
});

test('package.json engines : le runtime respecte la plage déclarée', () => {
  const { engines } = JSON.parse(fs.readFileSync(path.join(racine, 'package.json'), 'utf8'));
  const m = /^>=(\d+)\.(\d+)\.(\d+) <(\d+)$/.exec(engines.node);
  assert.ok(m, `format de engines.node inattendu : ${engines.node}`);
  const [, ma, mi, pa, borne] = m.map(Number);
  const dansPlage = (runtime[0] > ma || (runtime[0] === ma && (runtime[1] > mi || (runtime[1] === mi && runtime[2] >= pa)))) && runtime[0] < borne;
  assert.ok(dansPlage, `runtime ${process.versions.node} hors de engines.node (${engines.node})`);
});
