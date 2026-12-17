'use strict';
// Tests HTTP d'intégration et de non-régression sur le service en cours d'exécution.
// Usage : BASE_URL=http://localhost:8080 [APP_LOG=/tmp/app.log] node --test tests/regression/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const zlib = require('node:zlib');

const BASE = process.env.BASE_URL || 'http://localhost:8080';

test('/health', async () => {
  const r = await fetch(`${BASE}/health`);
  assert.equal(r.status, 200);
  assert.equal((await r.text()).trim(), 'ok');
});

test('/version cohérent avec la page', async () => {
  const v = await (await fetch(`${BASE}/version`)).json();
  assert.match(v.node, /^\d+\.\d+\.\d+$/);
  assert.ok(v.brotli && v.brotli !== 'inconnue');
  const html = await (await fetch(`${BASE}/`)).text();
  assert.ok(html.includes(`id="node-version">${v.node}<`), 'version de la page != /version');
});

test('page HTML', async () => {
  const r = await fetch(`${BASE}/`);
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/html/);
  const html = await r.text();
  assert.ok(html.length > 500, 'page vide');
  for (const attendu of ['<title>Node2Shell', 'id="titre"', 'CVE-2026-111497', 'id="node-version">', 'id="brotli-version">', 'id="etat">', '22.23.4', '24.22.1', '26.12.1']) {
    assert.ok(html.includes(attendu), `absent : ${attendu}`);
  }
  for (const interdit of [/undefined/i, /\[object Object\]/, />null</, /Internal Server Error/i, /Cannot GET/, /at [A-Za-z.]+ \(.*:\d+:\d+\)/, /Warning:|Deprecat/i]) {
    assert.doesNotMatch(html, interdit, `présent : ${interdit}`);
  }
});

test('Brotli : aller-retour fonctionnel', async () => {
  const texte = 'régression '.repeat(300);
  const compresse = zlib.brotliCompressSync(Buffer.from(texte));
  const r = await fetch(`${BASE}/brotli/decompress`, { method: 'POST', body: compresse });
  assert.equal(r.status, 200);
  assert.equal(await r.text(), texte);
});

test('Brotli : flux invalide refusé', async () => {
  const r = await fetch(`${BASE}/brotli/decompress`, { method: 'POST', body: 'pas du brotli' });
  assert.equal(r.status, 400);
});

test('journal de l\'application sans erreur', { skip: !process.env.APP_LOG }, () => {
  const journal = fs.readFileSync(process.env.APP_LOG, 'utf8');
  assert.doesNotMatch(journal, /Erreur de traitement|UnhandledPromiseRejection|TypeError|ReferenceError|RangeError/);
});
