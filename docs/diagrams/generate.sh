#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p docs/verification
for name in q2-architecture q2-classes; do
    xelatex -interaction=nonstopmode -halt-on-error \
        -output-directory=docs/diagrams "docs/diagrams/$name.tex" \
        > "docs/verification/$name-build.txt" 2>&1
    pdftoppm -singlefile -png -r 140 \
        "docs/diagrams/$name.pdf" "docs/diagrams/$name"
done
