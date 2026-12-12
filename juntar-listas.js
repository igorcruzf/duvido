// Junta arquivos JSON de listas em listas.js, conferindo o formato.
// Uso: node juntar-listas.js listas-1.json listas-2.json ...
const fs = require('fs');
const all = [];
const seen = new Set();
for (const f of process.argv.slice(2)) {
  for (const l of JSON.parse(fs.readFileSync(f, 'utf8'))) {
    const key = l.t.trim().toLowerCase();
    if (seen.has(key)) { console.warn('repetida:', l.t); continue; }
    if (!Array.isArray(l.itens) || l.itens.length !== 10 || new Set(l.itens.map((x) => x.toLowerCase())).size !== 10) {
      console.warn('fora do formato:', l.t);
      continue;
    }
    seen.add(key);
    all.push({ ...(l.n ? { n: l.n } : {}), t: l.t.trim(), cat: l.cat, ...(l.nivel ? { nivel: l.nivel } : {}), itens: l.itens.map((x) => x.trim()), ...(l.nota ? { nota: l.nota.trim() } : {}) });
  }
}
all.sort((a, b) => (a.n || 0) - (b.n || 0));
const out = `// Duvido — listas de 10. Gerado por juntar-listas.js; para corrigir uma lista, edite aqui mesmo.\nwindow.DUVIDO_LISTAS = ${JSON.stringify(all, null, 1)};\nif (typeof module !== 'undefined') module.exports = window.DUVIDO_LISTAS;\n`;
fs.writeFileSync('listas.js', out.replace('window.DUVIDO_LISTAS', '(typeof window !== \'undefined\' ? window : globalThis).DUVIDO_LISTAS').replace('module.exports = window.DUVIDO_LISTAS', 'module.exports = globalThis.DUVIDO_LISTAS || window.DUVIDO_LISTAS'));
console.log(all.length, 'listas');
