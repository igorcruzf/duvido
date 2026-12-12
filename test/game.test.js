const test = require('node:test');
const assert = require('node:assert');
const D = require('../game.js');
const LISTAS = require('../listas.js');

test('listas: 10 itens diferentes cada, títulos sem repetir', () => {
  assert.ok(LISTAS.length >= 240);
  assert.equal(new Set(LISTAS.map((l) => l.t.toLowerCase())).size, LISTAS.length);
  for (const l of LISTAS) {
    assert.equal(l.itens.length, 10, l.t);
    assert.ok(l.cat, l.t);
  }
});

test('conferir resposta: sem acento, sem artigo, nomes alternativos, pedaço do nome', () => {
  const l = { itens: ['Rússia', 'Rio Amazonas', 'Mianmar / Birmânia', 'Estados Unidos', 'Ronaldo Fenômeno / Ronaldo', 'Ilhas Salomão', 'Índia', 'Peru', 'Chade', 'Irã'] };
  assert.equal(D.find(l, 'russia'), 0);
  assert.equal(D.find(l, 'o amazonas'), 1);
  assert.equal(D.find(l, 'birmania'), 2);
  assert.equal(D.find(l, 'ESTADOS UNIDOS'), 3);
  assert.equal(D.find(l, 'ronaldo'), 4);
  assert.equal(D.find(l, 'india'), 6);
  assert.equal(D.find(l, 'ira'), 9, 'curto, mas igual');
  assert.equal(D.find(l, 'chile'), -1);
  assert.equal(D.find(l, 'ru'), -1, 'pedaço curto não vale');
  assert.equal(D.find(l, ''), -1);
});

test('baralho não repete até acabar e respeita o assunto', () => {
  const mem = new Map();
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const lists = [{ cat: 'A' }, { cat: 'A' }, { cat: 'B' }];
  const d = new D.Deck(lists, storage);
  const A = (l) => l.cat === 'A';
  const a = [d.draw(A), d.draw(A)];
  assert.deepEqual(a.sort(), [0, 1]);
  assert.equal(d.draw((l) => l.cat === 'B'), 2);
  assert.ok([0, 1].includes(new D.Deck(lists, storage).draw(A)), 'recomeça o assunto quando acaba');
});
