#!/usr/bin/env bash
# Кладёт игру из ветки dev в подпапку сайта. Запуск: add-dev.sh <папка с dev> <папка сайта>
set -euo pipefail
src=$1 site=$2 here=$(cd "$(dirname "$0")" && pwd)
rm -rf "$site/dev"
mkdir "$site/dev"
(cd "$src" && tar -c --exclude=./.git --exclude=./.github .) | tar -x -C "$site/dev"
# Сохранения отделяются до любого другого скрипта. Не вышло вставить: dev не публикуем, чтобы он не тронул прогресс
python3 - "$site/dev" "$here/dev-storage.js" <<'PY' || { rm -rf "$site/dev"; exit 1; }
import pathlib, sys
page, js = pathlib.Path(sys.argv[1], "index.html"), pathlib.Path(sys.argv[2]).read_text(encoding="utf-8")
html = page.read_text(encoding="utf-8")
if html.count("<head>") != 1 or "<script" in html.split("<head>")[0]:
    raise SystemExit("index.html: <head> not found or a script comes before it")
page.write_text(html.replace("<head>", "<head>\n<script>\n" + js + "</script>", 1), encoding="utf-8")
PY
