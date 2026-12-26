#!/usr/bin/env bash
# Ставит номер версии везде сразу: js/core/version.js, README.md и ?v= у стилей и модулей в index.html.
# Без нового ?v= браузер может взять из памяти старый модуль к новой странице.
# Пример: tools/set-version.sh 2.27.24
set -euo pipefail
cd "$(dirname "$0")/.."
v="${1:?номер версии, например 2.27.24}"
[[ "$v" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Нужен номер вида 2.27.24" >&2; exit 1; }
build="v$v.$(date +%Y%m%d)"
sed -i -E "s/(BUILD_VERSION = ')[^']*/\1$build/" js/core/version.js
sed -i -E "s/^Сборка: .*/Сборка: $build/" README.md
sed -i -E "s/((src|href)=\"(js|css)\/[^\"?]+\?v=)[^\"]*/\1$v/" index.html
echo "$build"
