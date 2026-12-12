// Duvido — ajudantes do jogo (um celular só). Quem está com o celular lê o título da lista; a roda
// vai falando respostas; alguém grita "Duvido!" e o celular confere se a resposta está na lista.
(function (root) {
  'use strict';

  /** Texto sem acento, minúsculo, sem pontuação: para comparar o que foi falado com a lista. */
  function norm(s) {
    return String(s || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/&/g, ' e ')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\b(o|a|os|as|de|da|do|das|dos|the|e)\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /** Nomes aceitos para um item ("Mianmar / Birmânia" aceita os dois). */
  const variants = (item) => String(item).split('/').map(norm).filter(Boolean);

  /**
   * Procura uma resposta na lista. Devolve o índice do item ou -1. Aceita a resposta igual, ou
   * contida no nome do item (ou o contrário) quando tem pelo menos 4 letras: "Amazonas" acha
   * "Rio Amazonas"; "Ronaldo" acha "Ronaldo Fenômeno / Ronaldo".
   */
  function find(list, answer) {
    const a = norm(answer);
    if (!a) return -1;
    for (let i = 0; i < list.itens.length; i++) if (variants(list.itens[i]).includes(a)) return i;
    if (a.length < 4) return -1;
    for (let i = 0; i < list.itens.length; i++) {
      for (const v of variants(list.itens[i])) {
        if (v.length >= 4 && (v.includes(a) || a.includes(v))) return i;
      }
    }
    return -1;
  }

  /** Baralho de listas que não repete até usar todas (guardado no celular). */
  class Deck {
    constructor(lists, storage, rand = Math.random) {
      this.lists = lists;
      this.storage = storage;
      this.rand = rand;
      let used = [];
      try {
        used = JSON.parse((storage && storage.getItem('duvido:usadas')) || '[]');
      } catch {
        used = [];
      }
      this.used = new Set(used.filter((i) => Number.isInteger(i) && i >= 0 && i < lists.length));
    }
    /** Próxima lista (de uma das categorias, se pedir). */
    draw(cats) {
      const ok = (i) => !cats || !cats.length || cats.includes(this.lists[i].cat);
      let free = [];
      for (let i = 0; i < this.lists.length; i++) if (ok(i) && !this.used.has(i)) free.push(i);
      if (!free.length) {
        for (let i = 0; i < this.lists.length; i++) if (ok(i)) this.used.delete(i);
        for (let i = 0; i < this.lists.length; i++) if (ok(i)) free.push(i);
      }
      const i = free[Math.floor(this.rand() * free.length)];
      this.used.add(i);
      try {
        if (this.storage) this.storage.setItem('duvido:usadas', JSON.stringify([...this.used]));
      } catch {
        /* sem espaço */
      }
      return i;
    }
  }

  const api = { norm, find, Deck };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Duvido = api;
})(typeof window !== 'undefined' ? window : globalThis);
