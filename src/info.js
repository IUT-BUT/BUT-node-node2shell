'use strict';

// Premières versions corrigées de CVE-2026-111497 par ligne de Node.js (avis officiel du 21 octobre 2026).
// Les lignes absentes de ce tableau et antérieures à 22 (20.x et plus anciennes) sont en fin de vie, sans correctif.
const CORRIGEES = { 22: [22, 23, 4], 24: [24, 22, 1], 26: [26, 12, 1] };

function decouper(version) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(version || ''));
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

function comparer(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  }
  return 0;
}

/** Retourne 'vulnérable', 'corrigé' ou 'inconnu' pour une version de Node.js. */
function statut(version) {
  const v = decouper(version);
  if (!v) return 'inconnu';
  const min = CORRIGEES[v[0]];
  if (min) return comparer(v, min) >= 0 ? 'corrigé' : 'vulnérable';
  return v[0] > 26 ? 'corrigé' : 'vulnérable';
}

/** Statut de la bibliothèque Brotli d'après l'enregistrement CVE (CNA Google) : affectée de 1.0.3 à <1.0.10, 1.1.0 à <1.1.1, 1.2.0 à <1.2.1. */
function statutBrotli(version) {
  const v = decouper(version);
  if (!v) return 'inconnu';
  const [ma, mi, pa] = v;
  const affectee = ma === 1 && ((mi === 0 && pa >= 3 && pa < 10) || (mi === 1 && pa < 1) || (mi === 2 && pa < 1));
  return affectee ? 'vulnérable' : 'corrigé';
}

function versions(proc = process) {
  return {
    node: proc.versions.node,
    brotli: proc.versions.brotli || 'inconnue',
    v8: proc.versions.v8,
    plateforme: `${proc.platform}-${proc.arch}`,
  };
}

function versionJson(proc = process) {
  const v = versions(proc);
  return { app: '0.1.0', node: v.node, brotli: v.brotli, v8: v.v8, plateforme: v.plateforme, etat: statut(v.node), etat_brotli: statutBrotli(v.brotli) };
}

module.exports = { CORRIGEES, decouper, comparer, statut, statutBrotli, versions, versionJson };
