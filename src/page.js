'use strict';

const { versions, statut } = require('./info');

function echapper(valeur) {
  return String(valeur === undefined || valeur === null ? '' : valeur)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function page(proc = process) {
  const v = versions(proc);
  const etat = statut(v.node);
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Node2Shell – laboratoire SBOM Sentinel</title>
<style>body{font-family:sans-serif;max-width:52rem;margin:2rem auto;padding:0 1rem;line-height:1.5}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:.25rem .6rem;text-align:left}</style>
</head>
<body>
<h1 id="titre">Node2Shell : écriture hors limites dans le décodeur Brotli de Node.js</h1>
<p id="intro">Cette application décompresse des flux Brotli avec <code>node:zlib</code>. Elle sert de cible de test à SBOM Sentinel et ne doit jamais être exposée sur Internet.</p>
<h2>CVE-2026-111497</h2>
<p>Le décodeur Brotli embarqué dans Node.js écrit au-delà d'un tampon interne lorsqu'il traite un flux malformé. Les lignes 22.x, 24.x et 26.x sont concernées. Correctifs : 22.23.4, 24.22.1 et 26.12.1. Score CVSS v4.0 : 9.2. La vulnérabilité se corrige en changeant la version du runtime Node.js, pas une dépendance npm.</p>
<h2>Environnement d'exécution</h2>
<table id="runtime">
<tr><th>Node.js</th><td id="node-version">${echapper(v.node)}</td></tr>
<tr><th>Brotli</th><td id="brotli-version">${echapper(v.brotli)}</td></tr>
<tr><th>Plateforme</th><td id="plateforme">${echapper(v.plateforme)}</td></tr>
<tr><th>État</th><td id="etat">${echapper(etat)}</td></tr>
</table>
<h2>Utilisation de Brotli</h2>
<p>Le point d'accès <code>POST /brotli/decompress</code> décompresse le corps reçu. <code>POST /brotli/compress</code> compresse un texte.</p>
</body>
</html>
`;
}

module.exports = { echapper, page };
