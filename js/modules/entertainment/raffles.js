/* ==========================================================================
   DreamSpace — Sorteadores & Geradores
   ========================================================================== */

function ensureCustomRaffles() {
  if (!Store.data.customRaffles) {
    Store.data.customRaffles = {};
    Store.save();
  }
}

function getRafflePool(id, baseItems) {
  ensureCustomRaffles();
  const custom = Store.data.customRaffles[id] || [];
  return [...baseItems, ...custom];
}

function renderRafflesTab(target) {
  ensureCustomRaffles();

  target.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:24px;">
      <!-- 1. Mídia com Imagem, Gênero, Ano e Sinopse -->
      <div>
        <h3 style="margin-bottom:12px; font-size:1.15rem;">🎬 Filmes, Séries & Animes</h3>
        <div class="grid-3">
          ${renderMediaRaffleCard('filmes', 'Sorteador de Filmes', 'film')}
          ${renderMediaRaffleCard('series', 'Sorteador de Séries', 'tv')}
          ${renderMediaRaffleCard('animes', 'Sorteador de Animes', 'sparkles')}
        </div>
      </div>

      <!-- 2. Utilitários Interativos: Números, Cara ou Coroa, Dados, Roleta -->
      <div>
        <h3 style="margin-bottom:12px; font-size:1.15rem;">🎲 Sorteadores Interativos</h3>
        <div class="grid-2">
          <!-- Números -->
          <div class="card">
            <div class="card-header"><div class="card-title"><i data-lucide="hash"></i> Sorteador de Números</div></div>
            <div style="display:flex; gap:8px; margin-bottom:12px;">
              <input class="input" type="number" id="numMin" value="1" placeholder="Mín" />
              <input class="input" type="number" id="numMax" value="100" placeholder="Máx" />
            </div>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
              <button class="btn btn-primary btn-sm" id="rollNumBtn">Sortear número</button>
              <span id="numResult" style="font-size:1.5rem; font-weight:700; color:var(--accent-hover);">—</span>
            </div>
          </div>

          <!-- Cara ou Coroa + Dados -->
          <div class="card">
            <div class="card-header"><div class="card-title"><i data-lucide="dices"></i> Cara ou Coroa & Dados</div></div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; margin-bottom:12px;">
              <button class="btn btn-soft btn-sm" id="coinBtn">🪙 Cara ou Coroa</button>
              <span id="coinResult" class="badge badge-pink">—</span>
            </div>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <select class="select" id="diceSides" style="width:auto;">
                <option value="4">D4</option>
                <option value="6" selected>D6</option>
                <option value="8">D8</option>
                <option value="10">D10</option>
                <option value="12">D12</option>
                <option value="20">D20</option>
              </select>
              <button class="btn btn-primary btn-sm" id="diceBtn">🎲 Rolar Dado</button>
              <span id="diceResult" style="font-size:1.35rem; font-weight:700; color:var(--accent-hover);">—</span>
            </div>
          </div>

          <!-- Roleta da Sorte Personalizável -->
          <div class="card" style="grid-column: 1 / -1;">
            <div class="card-header">
              <div class="card-title"><i data-lucide="disc"></i> Roleta da Sorte Personalizável</div>
              <button class="btn btn-primary btn-sm" id="spinWheelBtn">Girar Roleta ✨</button>
            </div>
            <div style="display:flex; gap:20px; flex-wrap:wrap; align-items:center;">
              <canvas id="wheelCanvas" width="240" height="240" style="border-radius:50%; box-shadow:var(--shadow-md);"></canvas>
              <div style="flex:1; min-width:220px;">
                <label class="form-label">Opções da roleta (uma por linha)</label>
                <textarea class="textarea" id="wheelOptionsInput" rows="5">Assistir um filme
Fazer um chá
Ler um livro
Desenhar algo fofo
Jogar um jogo
Ouvir música</textarea>
                <p id="wheelResult" style="margin-top:10px; font-weight:700; color:var(--accent-hover);"></p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. Lista de Sorteadores e Geradores -->
      <div>
        <h3 style="margin-bottom:12px; font-size:1.15rem;">✨ Sorteadores & Geradores Temáticos</h3>
        <div class="grid-3">
          ${ENT_LIST_RAFFLES.map(
            (r) => `
            <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
              <div>
                <div class="card-header" style="margin-bottom:8px;">
                  <div class="card-title" style="font-size:0.96rem;"><i data-lucide="${r.icon}"></i> ${r.title}</div>
                  <button class="icon-btn sm" data-add-raffle="${r.id}" title="Adicionar opção"><i data-lucide="plus"></i></button>
                </div>
                <p id="raffle-out-${r.id}" style="min-height:48px; font-size:0.88rem; color:var(--text-secondary);">Clique em sortear!</p>
              </div>
              <button class="btn btn-soft btn-sm" data-roll-raffle="${r.id}">Sortear</button>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </div>
  `;

  if (window.lucide) lucide.createIcons({ nodes: [target] });
  bindRafflesEvents(target);
}

function renderMediaRaffleCard(id, title, icon) {
  return `
    <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
      <div>
        <div class="card-header" style="margin-bottom:10px;">
          <div class="card-title" style="font-size:0.98rem;"><i data-lucide="${icon}"></i> ${title}</div>
          <button class="icon-btn sm" data-add-media="${id}" title="Adicionar opção"><i data-lucide="plus"></i></button>
        </div>
        <div id="media-out-${id}" style="min-height:140px; font-size:0.86rem; color:var(--text-secondary);">
          Clique em sortear para descobrir uma recomendação com sinopse e ano!
        </div>
      </div>
      <button class="btn btn-primary btn-sm" data-roll-media="${id}">Sortear ✨</button>
    </div>
  `;
}

function bindRafflesEvents(target) {
  const mediaMap = {
    filmes: ENT_MEDIA_MOVIES,
    series: ENT_MEDIA_SERIES,
    animes: ENT_MEDIA_ANIMES,
  };

  target.querySelectorAll('[data-roll-media]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.rollMedia;
      const pool = getRafflePool(id, mediaMap[id]);
      const item = pool[Math.floor(Math.random() * pool.length)];
      const out = target.querySelector(`#media-out-${id}`);
      out.innerHTML = `
        <div style="display:flex; gap:10px; align-items:flex-start;">
          ${
            item.image
              ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" onerror="this.style.display='none'" style="width:68px; height:96px; object-fit:cover; border-radius:var(--radius-sm); flex-shrink:0;" />`
              : ''
          }
          <div>
            <strong style="display:block; color:var(--text-primary); font-size:0.95rem;">${escapeHtml(item.title)} (${item.year})</strong>
            <span class="badge badge-pink" style="margin:4px 0;">${escapeHtml(item.genre)}</span>
            <p style="font-size:0.82rem; color:var(--text-secondary); margin-top:4px;">${escapeHtml(item.synopsis)}</p>
          </div>
        </div>
      `;
    });
  });

  target.querySelectorAll('[data-add-media]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.addMedia;
      openModal(
        'Adicionar Opção',
        `
        <form id="customMediaForm">
          <div class="form-group"><label class="form-label">Título</label><input class="input" name="title" required /></div>
          <div class="grid-2" style="gap:8px;">
            <div class="form-group"><label class="form-label">Ano</label><input class="input" type="number" name="year" value="2024" required /></div>
            <div class="form-group"><label class="form-label">Gênero</label><input class="input" name="genre" required /></div>
          </div>
          <div class="form-group"><label class="form-label">URL da imagem (opcional)</label><input class="input" name="image" /></div>
          <div class="form-group"><label class="form-label">Sinopse</label><textarea class="textarea" name="synopsis" rows="3" required></textarea></div>
          <button class="btn btn-primary" type="submit" style="width:100%;">Salvar</button>
        </form>
      `
      );
      document.getElementById('customMediaForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        if (!Store.data.customRaffles[id]) Store.data.customRaffles[id] = [];
        Store.data.customRaffles[id].push({
          title: fd.get('title').trim(),
          year: Number(fd.get('year')),
          genre: fd.get('genre').trim(),
          image: fd.get('image').trim(),
          synopsis: fd.get('synopsis').trim(),
        });
        Store.save();
        closeModal();
        showToast('Opção adicionada ao sorteador!', 'success');
      });
    });
  });

  // List raffles
  target.querySelectorAll('[data-roll-raffle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.rollRaffle;
      const def = ENT_LIST_RAFFLES.find((r) => r.id === id);
      const pool = getRafflePool(id, def.items);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      target.querySelector(`#raffle-out-${id}`).textContent = pick;
    });
  });

  target.querySelectorAll('[data-add-raffle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.addRaffle;
      openModal(
        'Adicionar Nova Opção',
        `
        <form id="customRaffleForm">
          <div class="form-group">
            <label class="form-label">Sua opção personalizada</label>
            <input class="input" name="opt" required placeholder="Digite aqui..." />
          </div>
          <button class="btn btn-primary" type="submit" style="width:100%;">Adicionar</button>
        </form>
      `
      );
      document.getElementById('customRaffleForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const val = new FormData(e.target).get('opt').trim();
        if (!Store.data.customRaffles[id]) Store.data.customRaffles[id] = [];
        Store.data.customRaffles[id].push(val);
        Store.save();
        closeModal();
        showToast('Opção adicionada!', 'success');
      });
    });
  });

  // Number raffle
  target.querySelector('#rollNumBtn').addEventListener('click', () => {
    const min = Number(target.querySelector('#numMin').value);
    const max = Number(target.querySelector('#numMax').value);
    const lo = Math.min(min, max);
    const hi = Math.max(min, max);
    target.querySelector('#numResult').textContent = Math.floor(Math.random() * (hi - lo + 1)) + lo;
  });

  // Coin
  target.querySelector('#coinBtn').addEventListener('click', () => {
    target.querySelector('#coinResult').textContent = Math.random() < 0.5 ? '👑 Cara' : '🌸 Coroa';
  });

  // Dice
  target.querySelector('#diceBtn').addEventListener('click', () => {
    const sides = Number(target.querySelector('#diceSides').value);
    target.querySelector('#diceResult').textContent = Math.floor(Math.random() * sides) + 1;
  });

  // Wheel
  const wheelCanvas = target.querySelector('#wheelCanvas');
  const wheelInput = target.querySelector('#wheelOptionsInput');
  let wheelAngle = 0;

  function drawWheel() {
    const opts = wheelInput.value
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const ctx = wheelCanvas.getContext('2d');
    const r = wheelCanvas.width / 2;
    ctx.clearRect(0, 0, wheelCanvas.width, wheelCanvas.height);
    if (!opts.length) return;
    const colors = ['#f8b4d9', '#c9b6ff', '#a8d8ff', '#ffd6c2', '#b8f0dc', '#fde8f3'];
    const slice = (2 * Math.PI) / opts.length;
    opts.forEach((opt, i) => {
      const start = wheelAngle + i * slice;
      ctx.beginPath();
      ctx.moveTo(r, r);
      ctx.arc(r, r, r - 4, start, start + slice);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.save();
      ctx.translate(r, r);
      ctx.rotate(start + slice / 2);
      ctx.fillStyle = '#3b3146';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(opt.slice(0, 16), r - 14, 4);
      ctx.restore();
    });
  }
  drawWheel();
  wheelInput.addEventListener('input', drawWheel);

  target.querySelector('#spinWheelBtn').addEventListener('click', () => {
    const opts = wheelInput.value
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!opts.length) return;
    const extra = Math.random() * Math.PI * 2 + Math.PI * 6;
    const startAngle = wheelAngle;
    const startTime = performance.now();
    const duration = 1600;

    function anim(now) {
      const t = Math.min(1, (now - startAngle * 0 - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      wheelAngle = startAngle + extra * ease;
      drawWheel();
      if (t < 1) requestAnimationFrame(anim);
      else {
        const picked = opts[Math.floor(Math.random() * opts.length)];
        target.querySelector('#wheelResult').textContent = `Resultado: ${picked} 🎉`;
      }
    }
    requestAnimationFrame(anim);
  });
}
