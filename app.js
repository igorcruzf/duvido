// Duvido — interface de um celular só.
(() => {
  'use strict';

  const D = Duvido;
  const LISTAS = DUVIDO_LISTAS;
  const $app = document.getElementById('app');
  const $toast = document.getElementById('toast');
  const deck = new D.Deck(LISTAS, localStorage);
  const CATS = [...new Set(LISTAS.map((l) => l.cat))];
  const NIVEIS = ['Fácil', 'Médio', 'Desafio'].filter((n) => LISTAS.some((l) => l.nivel === n));
  const EMOJI = {
    'Geografia e mundo': '🌍',
    Brasil: '🇧🇷',
    'Filmes, séries e entretenimento': '🎬',
    Música: '🎵',
    'Games, tecnologia e internet': '🎮',
    'Comida e bebida': '🍕',
    'Animais e natureza': '🐾',
    Esportes: '⚽',
    'Marcas, negócios e dinheiro': '💰',
    'Curiosidades, cultura e cotidiano': '🏆',
  };
  const icon = (c) => (EMOJI[c] ? `${EMOJI[c]} ` : '');

  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem('duvido:estado2') || 'null');
    } catch {
      return null;
    }
  })();
  const S = {
    cats: ((saved && saved.cats) || []).filter((c) => CATS.includes(c)),
    niveis: ((saved && saved.niveis) || []).filter((n) => NIVEIS.includes(n)),
    list: saved && Number.isInteger(saved.list) && LISTAS[saved.list] ? saved.list : null,
    said: (saved && saved.said) || [],
    hidden: false,
  };

  const h = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let toastTimer;
  function toast(msg) {
    $toast.textContent = msg;
    $toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $toast.classList.remove('show'), 2600);
  }
  function save() {
    try {
      localStorage.setItem('duvido:estado2', JSON.stringify({ cats: S.cats, niveis: S.niveis, list: S.list, said: S.said }));
    } catch {
      /* sem espaço */
    }
  }

  const pass = (l) => (!S.cats.length || S.cats.includes(l.cat)) && (!S.niveis.length || S.niveis.includes(l.nivel));

  function homeView() {
    const n = LISTAS.filter(pass).length;
    return `
      <header class="hero">
        <p class="kicker">top 10 · um celular só</p>
        <h1 class="logo">Duvido<span>!</span></h1>
        <p class="tagline">Quem está com o celular lê o título de uma lista de 10. A roda vai falando respostas. Achou que a resposta anterior não está na lista? Grita <b>“Duvido!”</b></p>
      </header>
      ${S.list != null ? `<div class="card resume"><p>Lista no meio: <b>${h(LISTAS[S.list].t)}</b></p><button class="btn btn-go" data-action="back">Voltar para a lista</button></div>` : ''}
      <section class="card">
        <p class="label">Assuntos <small>${n} listas</small></p>
        <div class="chips">
          <button class="chip${S.cats.length ? '' : ' on'}" data-action="allCats">Todos</button>
          ${CATS.map((c) => `<button class="chip${S.cats.includes(c) ? ' on' : ''}" data-action="cat" data-cat="${h(c)}">${icon(c)}${h(c)}</button>`).join('')}
        </div>
        ${NIVEIS.length ? `<p class="label">Dificuldade</p>
        <div class="chips">
          <button class="chip${S.niveis.length ? '' : ' on'}" data-action="allNiveis">Todas</button>
          ${NIVEIS.map((v) => `<button class="chip${S.niveis.includes(v) ? ' on' : ''}" data-action="nivel" data-nivel="${h(v)}">${h(v)}</button>`).join('')}
        </div>` : ''}
        <button class="btn btn-go big" data-action="draw" ${n ? '' : 'disabled'}>${n ? 'Sortear uma lista' : 'Nenhuma lista com esse filtro'}</button>
      </section>
      <details class="howto">
        <summary>Como se joga</summary>
        <ol>
          <li>Uma pessoa pega o celular, sorteia uma lista e lê o título em voz alta. Ex.: “Países mais populosos do mundo”. Só ela vê as respostas.</li>
          <li>Na roda, cada um na sua vez fala uma resposta que ainda não foi dita. Quem está com o celular marca as certas.</li>
          <li>Se alguém achar que a resposta anterior está errada, grita <b>“Duvido!”</b>. Quem está com o celular olha a lista:
            está na lista? <b>Quem duvidou sai</b>. Não está? <b>Quem falou sai</b>.</li>
          <li>Não lembra de nada? Pode passar a vez e sair da rodada. Fica o último em pé (ou acabam as 10 respostas).</li>
          <li>Na rodada seguinte, o celular passa para a próxima pessoa.</li>
        </ol>
      </details>
      <a class="igoteca-link" href="https://igorcruzf.github.io/">← Mais jogos na <b>Igoteca</b></a>`;
  }

  function listView() {
    const l = LISTAS[S.list];
    const left = 10 - S.said.length;
    return `
      <header class="bar">
        <button class="link" data-action="home">← Início</button>
        <span class="tags">${l.nivel ? `<span class="tag nivel n-${h(l.nivel === 'Fácil' ? 'facil' : l.nivel === 'Médio' ? 'medio' : 'desafio')}">${h(l.nivel)}</span>` : ''}<span class="tag">${icon(l.cat)}${h(l.cat)}</span></span>
      </header>
      <section class="stage">
        <h2 class="title"><small>Top 10</small>${h(l.t)}</h2>
        ${l.nota ? `<p class="nota">${h(l.nota)}</p>` : ''}
        <div class="list-head">
          <span>${S.said.length} de 10 ditas</span>
          <button class="link" data-action="hide">${S.hidden ? 'Mostrar respostas' : 'Esconder respostas'}</button>
        </div>
        <ol class="items ${S.hidden ? 'hidden' : ''}">
          ${l.itens.map((it, i) => `<li><button class="item${S.said.includes(i) ? ' said' : ''}" data-action="said" data-i="${i}" ${S.hidden ? 'tabindex="-1"' : ''}><b>${i + 1}</b><span>${h(it)}</span></button></li>`).join('')}
        </ol>
        ${S.hidden ? '<p class="hint center">Respostas escondidas: pode mostrar o título para a roda.</p>' : '<p class="hint center">Toque numa resposta quando alguém falar.</p>'}
        ${left ? '' : '<p class="all">Todas as 10 foram ditas! 🎉</p>'}
        <button class="btn btn-line" data-action="draw">Próxima lista</button>
      </section>`;
  }

  function render() {
    $app.innerHTML = S.list == null || S.view === 'home' ? homeView() : listView();
    document.body.dataset.screen = S.list == null || S.view === 'home' ? 'home' : 'list';
    save();
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    switch (el.dataset.action) {
      case 'allCats':
        S.cats = [];
        break;
      case 'allNiveis':
        S.niveis = [];
        break;
      case 'nivel': {
        const v = el.dataset.nivel;
        S.niveis = S.niveis.includes(v) ? S.niveis.filter((x) => x !== v) : [...S.niveis, v];
        break;
      }
      case 'cat': {
        const c = el.dataset.cat;
        S.cats = S.cats.includes(c) ? S.cats.filter((x) => x !== c) : [...S.cats, c];
        break;
      }
      case 'draw':
        S.list = deck.draw(pass);
        S.said = [];
        S.hidden = false;
        S.view = 'list';
        window.scrollTo({ top: 0 });
        break;
      case 'home':
        S.view = 'home';
        break;
      case 'back':
        S.view = 'list';
        break;
      case 'hide':
        S.hidden = !S.hidden;
        break;
      case 'said': {
        if (S.hidden) return;
        const i = Number(el.dataset.i);
        S.said = S.said.includes(i) ? S.said.filter((x) => x !== i) : [...S.said, i];
        if (S.said.length === 10 && navigator.vibrate) navigator.vibrate([30, 60, 30]);
        break;
      }
      default:
        return;
    }
    render();
  });

  S.view = S.list != null ? 'list' : 'home';
  render();
})();
