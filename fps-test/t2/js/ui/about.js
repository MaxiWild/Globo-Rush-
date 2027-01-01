"use strict";
// «Об игре»

// «Об игре»: каждая версия на своей плитке
function renderReadme(){
  gid('readmeBody').innerHTML = README_TEXT.split('\n## ').slice(1).map(part => {
    const [head, ...lines] = part.split('\n').filter(Boolean);
    return `<div class="tile"><b>${head}</b><ul>${lines.map(l => `<li>${l.slice(2)}</li>`).join('')}</ul></div>`;
  }).join('');
}
