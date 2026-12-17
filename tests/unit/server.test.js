'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const zlib = require('node:zlib');
const { creerServeur } = require('../../src/server');

async function avecServeur(fn) {
  const serveur = creerServeur();
  await new Promise((r) => serveur.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${serveur.address().port}`;
  try {
    await fn(base);
  } finally {
    await new Promise((r) => serveur.close(r));
  }
}

test('/health et /version', () => avecServeur(async (base) => {
  const h = await fetch(`${base}/health`);
  assert.equal(h.status, 200);
  assert.equal((await h.text()).trim(), 'ok');
  const v = await (await fetch(`${base}/version`)).json();
  assert.equal(v.node, process.versions.node);
}));

test('aller-retour Brotli via l\'API', () => avecServeur(async (base) => {
  const texte = 'Bonjour Brotli '.repeat(200);
  const c = await fetch(`${base}/brotli/compress`, { method: 'POST', body: texte });
  const compresse = Buffer.from(await c.arrayBuffer());
  assert.ok(compresse.length < texte.length);
  assert.equal(zlib.brotliDecompressSync(compresse).toString(), texte);
  const d = await fetch(`${base}/brotli/decompress`, { method: 'POST', body: compresse });
  assert.equal(d.status, 200);
  assert.equal(await d.text(), texte);
}));

test('flux non Brotli refusé proprement', () => avecServeur(async (base) => {
  const d = await fetch(`${base}/brotli/decompress`, { method: 'POST', body: 'ceci n\'est pas du brotli' });
  assert.equal(d.status, 400);
  assert.match(await d.text(), /invalide/);
}));

test('URL inconnue : 404', () => avecServeur(async (base) => {
  assert.equal((await fetch(`${base}/nope`)).status, 404);
}));
