#!/usr/bin/env bash
# Compile les deux CV et les copie dans le site.
set -euo pipefail
cd "$(dirname "$0")"
for lang in en fr; do
  latexmk -pdf -interaction=nonstopmode -halt-on-error -outdir=build "cv-$lang.tex" >/dev/null
  mkdir -p ../public/cv
  cp "build/cv-$lang.pdf" "../public/cv/abdy-mohameden-cv-$lang.pdf"
done
