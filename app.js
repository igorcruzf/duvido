// Duvido — interface de um celular só.
(() => {
  'use strict';

  const D = Duvido;
  const LISTAS = DUVIDO_LISTAS;
  const $app = document.getElementById('app');
  const $toast = document.getElementById('toast');
  const deck = new D.Deck(LISTAS, localStorage);
  const CATS = [...new Set(LISTAS.map((l) => l.cat))].sort((a, b) => a.localeCompare(b, 'pt'));

  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem('duvido:estado') || 'null');
    } catch {
      return null;
    }
  })();
  const S = {
    cats: (saved && saved.cats) || [],
    list: saved && Number.isInteger(saved.list) && LISTAS[saved.list] ? saved.list : null,
    said: (saved && saved.said) || [],
    hidden: false,
    check: null, // { text, result } na janela do "Duvido!"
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
      localStorage.setItem('duvido:estado', JSON.stringify({ cats: S.cats, list: S.list, said: S.said }));
    } catch {
      /* sem espaço */
    }
  }

  function homeView() {
    const n = S.cats.length ? LISTAS.filter((l) => S.cats.includes(l.cat)).length : LISTAS.length;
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
          ${CATS.map((c) => `<button class="chip${S.cats.includes(c) ? ' on' : ''}" data-action="cat" data-cat="${h(c)}">${h(c)}</button>`).join('')}
        </div>
        <button class="btn btn-go big" data-action="draw">Sortear uma lista</button>
      </section>
      <details class="howto">
        <summary>Como se joga</summary>
        <ol>
          <li>Uma pessoa pega o celular, sorteia uma lista e lê o título em voz alta. Ex.: “Os 10 maiores países do mundo em área”. Só ela vê as respostas.</li>
          <li>Na roda, cada um na sua vez fala uma resposta que ainda não foi dita. Quem está com o celular marca as certas.</li>
          <li>Se alguém achar que a resposta anterior está errada, grita <b>“Duvido!”</b>. Quem está com o celular confere:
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
        <span class="tag">${h(l.cat)}</span>
      </header>
      <section class="stage">
        <h2 class="title">${h(l.t)}</h2>
        ${l.nota ? `<p class="nota">${h(l.nota)}</p>` : ''}
        <div class="list-head">
          <span>${S.said.length} de 10 ditas</span>
          <button class="link" data-action="hide">${S.hidden ? 'Mostrar respostas' : 'Esconder respostas'}</button>
        </div>
        <ol class="items ${S.hidden ? 'hidden' : ''}">
          ${l.itens.map((it, i) => `<li><button class="item${S.said.includes(i) ? ' said' : ''}" data-action="said" data-i="${i}" ${S.hidden ? 'tabindex="-1"' : ''}><b>${i + 1}</b><span>${h(it)}</span></button></li>`).join('')}
        </ol>
        ${S.hidden ? '<p class="hint center">Respostas escondidas: pode mostrar o título para a roda.</p>' : '<p class="hint center">Toque numa resposta quando alguém falar.</p>'}
        <button class="btn btn-duvido" data-action="duvido">Duvido!</button>
        ${left ? '' : '<p class="all">Todas as 10 foram ditas! 🎉</p>'}
        <button class="btn btn-line" data-action="draw">Próxima lista</button>
      </section>
      ${S.check ? checkView(l) : ''}`;
  }

  function checkView(l) {
    const c = S.check;
    let res = '';
    if (c.text.trim()) {
      const i = D.find(l, c.text);
      res = i >= 0
        ? `<div class="verdict yes"><b>Está na lista!</b><span>nº ${i + 1}: ${h(l.itens[i])}</span><em>Quem duvidou sai.</em></div>`
        : `<div class="verdict no"><b>Não achei na lista</b><span>Confira os 10 abaixo antes de decidir.</span><em>Se não estiver mesmo, quem falou sai.</em></div>`;
    }
    return `
      <div class="sheet-bg" data-action="closeCheck"></div>
      <section class="sheet" role="dialog" aria-label="Duvido">
        <h3>Duvido!</h3>
        <label class="field"><span>O que a pessoa falou?</span>
          <input class="input" data-check autocomplete="off" autocapitalize="sentences" placeholder="Digite para conferir" value="${h(c.text)}">
        </label>
        <div data-verdict>${res}</div>
        <ol class="mini">${l.itens.map((it, i) => `<li class="${S.said.includes(i) ? 'said' : ''}">${h(it)}</li>`).join('')}</ol>
        <div class="row">
          <button class="btn btn-line" data-action="closeCheck">Fechar</button>
          ${res && D.find(l, c.text) >= 0 && !S.said.includes(D.find(l, c.text)) ? `<button class="btn btn-go" data-action="markFound">Marcar como dita</button>` : ''}
        </div>
      </section>`;
  }

  function render() {
    const focusCheck = document.activeElement && document.activeElement.matches('[data-check]');
    $app.innerHTML = S.list == null || S.view === 'home' ? homeView() : listView();
    document.body.dataset.screen = S.list == null || S.view === 'home' ? 'home' : 'list';
    if (focusCheck || S.focusCheck) {
      const el = $app.querySelector('[data-check]');
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
      S.focusCheck = false;
    }
    save();
  }

  document.addEventListener('input', (e) => {
    if (!e.target.matches('[data-check]')) return;
    S.check.text = e.target.value;
    // só atualiza o veredito (redesenhar tudo fecharia o teclado em alguns celulares)
    const tmp = document.createElement('div');
    tmp.innerHTML = checkView(LISTAS[S.list]);
    $app.querySelector('[data-verdict]').innerHTML = tmp.querySelector('[data-verdict]').innerHTML;
    const row = $app.querySelector('.sheet .row');
    row.innerHTML = tmp.querySelector('.sheet .row').innerHTML;
  });

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    switch (el.dataset.action) {
      case 'allCats':
        S.cats = [];
        break;
      case 'cat': {
        const c = el.dataset.cat;
        S.cats = S.cats.includes(c) ? S.cats.filter((x) => x !== c) : [...S.cats, c];
        break;
      }
      case 'draw':
        S.list = deck.draw(S.cats);
        S.said = [];
        S.hidden = false;
        S.check = null;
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
      case 'duvido':
        S.check = { text: '' };
        S.focusCheck = true;
        if (navigator.vibrate) navigator.vibrate(40);
        break;
      case 'closeCheck':
        S.check = null;
        break;
      case 'markFound': {
        const i = D.find(LISTAS[S.list], S.check.text);
        if (i >= 0 && !S.said.includes(i)) S.said.push(i);
        S.check = null;
        toast('Marcada como dita.');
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
