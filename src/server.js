'use strict';

const http = require('node:http');
const zlib = require('node:zlib');
const { versionJson } = require('./info');
const { page } = require('./page');

const LIMITE_ENTREE = 1024 * 1024;
const LIMITE_SORTIE = 4 * 1024 * 1024;

function lireCorps(req) {
  return new Promise((resolve, reject) => {
    const morceaux = [];
    let taille = 0;
    req.on('data', (c) => {
      taille += c.length;
      if (taille > LIMITE_ENTREE) {
        reject(Object.assign(new Error('corps trop gros'), { code: 413 }));
        req.destroy();
        return;
      }
      morceaux.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(morceaux)));
    req.on('error', reject);
  });
}

function repondre(res, code, type, corps) {
  res.writeHead(code, { 'Content-Type': type });
  res.end(corps);
}

async function traiter(req, res) {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && pathname === '/') return repondre(res, 200, 'text/html; charset=utf-8', page());
  if (req.method === 'GET' && pathname === '/health') return repondre(res, 200, 'text/plain; charset=utf-8', 'ok\n');
  if (req.method === 'GET' && pathname === '/version') {
    return repondre(res, 200, 'application/json; charset=utf-8', `${JSON.stringify(versionJson())}\n`);
  }
  if (req.method === 'POST' && pathname === '/brotli/compress') {
    const entree = await lireCorps(req);
    return repondre(res, 200, 'application/octet-stream', zlib.brotliCompressSync(entree));
  }
  if (req.method === 'POST' && pathname === '/brotli/decompress') {
    const entree = await lireCorps(req);
    try {
      const sortie = zlib.brotliDecompressSync(entree, { maxOutputLength: LIMITE_SORTIE });
      return repondre(res, 200, 'text/plain; charset=utf-8', sortie);
    } catch (e) {
      console.log(`Flux Brotli refusé : ${e.code || e.message}`);
      return repondre(res, 400, 'text/plain; charset=utf-8', 'flux Brotli invalide\n');
    }
  }
  return repondre(res, 404, 'text/plain; charset=utf-8', 'introuvable\n');
}

function creerServeur() {
  return http.createServer((req, res) => {
    traiter(req, res).catch((e) => {
      console.log(`Erreur de traitement : ${e.message}`);
      if (!res.headersSent) repondre(res, e.code === 413 ? 413 : 500, 'text/plain; charset=utf-8', 'erreur\n');
    });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 8080);
  creerServeur().listen(port, () => {
    console.log(`Démarrage sur le port ${port} (node ${process.versions.node}, brotli ${process.versions.brotli})`);
  });
}

module.exports = { creerServeur };
