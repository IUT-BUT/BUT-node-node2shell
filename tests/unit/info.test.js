'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { statut, statutBrotli, decouper, versionJson } = require('../../src/info');
const { echapper, page } = require('../../src/page');

test('statut : versions vulnérables', () => {
  assert.equal(statut('24.22.0'), 'vulnérable');
  assert.equal(statut('v22.23.3'), 'vulnérable');
  assert.equal(statut('26.12.0'), 'vulnérable');
  assert.equal(statut('20.20.2'), 'vulnérable'); // fin de vie, sans correctif
});

test('statut : versions corrigées', () => {
  assert.equal(statut('24.22.1'), 'corrigé');
  assert.equal(statut('24.23.0'), 'corrigé');
  assert.equal(statut('22.23.4'), 'corrigé');
  assert.equal(statut('22.23.5'), 'corrigé');
  assert.equal(statut('26.12.1'), 'corrigé');
  assert.equal(statut('26.14.0'), 'corrigé');
});

test('statut : entrées invalides', () => {
  assert.equal(statut(undefined), 'inconnu');
  assert.equal(statut('abc'), 'inconnu');
});

test('decouper', () => {
  assert.deepEqual(decouper('v24.22.1'), [24, 22, 1]);
  assert.equal(decouper('x'), null);
});

test('versionJson reflète le runtime courant', () => {
  const j = versionJson();
  assert.equal(j.node, process.versions.node);
  assert.equal(j.etat, statut(process.versions.node));
});

test('page : contenu et échappement', () => {
  assert.equal(echapper('<b>"x"</b>'), '&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
  assert.equal(echapper(null), '');
  const html = page();
  assert.match(html, /<title>Node2Shell/);
  assert.match(html, /CVE-2026-111497/);
  assert.ok(html.includes(`id="node-version">${process.versions.node}<`));
  assert.doesNotMatch(html, /undefined|\[object Object\]|>null</);
});

test("statutBrotli : plages de l'enregistrement CVE (CNA Google)", () => {
  for (const v of ['1.0.3', '1.0.9', '1.1.0', '1.2.0']) assert.equal(statutBrotli(v), 'vulnérable', v);
  for (const v of ['1.0.10', '1.1.1', '1.2.1', '1.3.0']) assert.equal(statutBrotli(v), 'corrigé', v);
  assert.equal(statutBrotli(undefined), 'inconnu');
});
