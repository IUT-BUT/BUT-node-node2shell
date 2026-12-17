#!/usr/bin/env bash
# Vérifie le SBOM CycloneDX : version de Node.js déclarée et état attendu.
# Usage : scripts/verify-sbom.sh <sbom.cdx.json> <vulnerable|remediated>
set -uo pipefail
sbom="${1:?SBOM requis}"; attendu="${2:?vulnerable|remediated}"
[ -s "$sbom" ] || { echo "FAIL SBOM absent ou vide : $sbom"; exit 1; }
grep -q '"bomFormat": *"CycloneDX"' "$sbom" && echo "ok   format CycloneDX" || { echo "FAIL format CycloneDX"; exit 1; }
node="$(grep -o 'pkg:generic/node@[0-9][0-9.]*' "$sbom" | head -1 | sed 's/.*@//')"
[ -n "$node" ] && echo "ok   Node.js dans le SBOM : $node" || { echo "FAIL Node.js absent du SBOM"; exit 1; }
ge() { [ "$(printf '%s\n%s\n' "$1" "$2" | sort -V | head -1)" = "$2" ]; }
major="${node%%.*}"
case "$major" in 22) min=22.23.4 ;; 24) min=24.22.1 ;; 26) min=26.12.1 ;; *) [ "$major" -gt 26 ] && min=0 || min=999 ;; esac
corrige=0; ge "$node" "$min" && corrige=1
case "$attendu" in
  vulnerable) [ "$corrige" = 0 ] && echo "ok   état vulnérable (Node.js $node)" || { echo "FAIL Node.js $node est déjà corrigé"; exit 1; } ;;
  remediated) [ "$corrige" = 1 ] && echo "ok   Node.js corrigé ($node)" || { echo "FAIL Node.js $node non corrigé (minimum : $min)"; exit 1; } ;;
  *) echo "mode inconnu : $attendu"; exit 2 ;;
esac
