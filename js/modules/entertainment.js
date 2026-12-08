/* ==========================================================================
   DreamSpace — Espaço de Entretenimento (Hub)
   ========================================================================== */

let entTab = 'raffles';

function renderEntertainment(container) {
  container.innerHTML = `
    <div class="section-header">
      <div>
        <h2>Espaço de Entretenimento</h2>
        <p class="section-subtitle">Sorteadores, jogos, quizzes e espaço criativo em um só lugar.</p>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn ${entTab === 'raffles' ? 'active' : ''}" data-ent-tab="raffles">🎲 Sorteadores</button>
      <button class="tab-btn ${entTab === 'games' ? 'active' : ''}" data-ent-tab="games">🎮 Jogos</button>
      <button class="tab-btn ${entTab === 'quizzes' ? 'active' : ''}" data-ent-tab="quizzes">✨ Quizzes</button>
      <button class="tab-btn ${entTab === 'creative' ? 'active' : ''}" data-ent-tab="creative">🎨 Espaço Criativo</button>
    </div>

    <div id="entContent"></div>
  `;

  if (window.lucide) lucide.createIcons({ nodes: [container] });

  container.querySelectorAll('[data-ent-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      entTab = btn.dataset.entTab;
      renderEntertainment(container);
    });
  });

  const target = container.querySelector('#entContent');
  if (entTab === 'raffles') renderRafflesTab(target);
  else if (entTab === 'games') renderGamesTab(target);
  else if (entTab === 'quizzes') renderQuizzesTab(target);
  else if (entTab === 'creative') renderCreativeTab(target);
}

/* Shared Memory Game & Drawing Space (used by Jogos and Espaço Criativo) */
function renderMemoryGame(target) {
  const icons = ['🌸', '✨', '☁️', '🦋', '🍓', '🌙', '🌷', '🎨'];
  let deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
  let flipped = [];
  let matched = new Set();
  let moves = 0;

  function draw() {
    target.innerHTML = `
      <div style="max-width:440px; margin:0 auto; text-align:center;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <span class="badge">Jogadas: ${moves}</span>
          <button class="btn btn-soft btn-sm" id="resetMemBtn">Reiniciar</button>
        </div>
        <div class="memory-grid">
          ${deck
            .map((sym, idx) => {
              const isOpen = flipped.includes(idx) || matched.has(idx);
              const cls = ['memory-card', isOpen ? 'flipped' : '', matched.has(idx) ? 'matched' : ''].filter(Boolean).join(' ');
              return `<button class="${cls}" data-mem-idx="${idx}">${isOpen ? sym : '✦'}</button>`;
            })
            .join('')}
        </div>
      </div>
    `;

    target.querySelector('#resetMemBtn').addEventListener('click', () => renderMemoryGame(target));
    target.querySelectorAll('[data-mem-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.memIdx);
        if (flipped.length >= 2 || flipped.includes(idx) || matched.has(idx)) return;
        flipped.push(idx);
        draw();

        if (flipped.length === 2) {
          moves++;
          const [a, b] = flipped;
          if (deck[a] === deck[b]) {
            matched.add(a);
            matched.add(b);
            flipped = [];
            if (matched.size === deck.length) {
              showToast(`Parabéns! Você venceu em ${moves} jogadas! 🎉`, 'success');
            }
            draw();
          } else {
            setTimeout(() => {
              flipped = [];
              draw();
            }, 650);
          }
        }
      });
    });
  }
  draw();
}

function renderDrawingSpace(target) {
  target.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title"><i data-lucide="brush"></i> Tela de Desenho Livre</div>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <input type="color" id="drawColor" value="#c084fc" title="Cor do pincel" style="width:36px; height:32px; border:none; background:none; cursor:pointer;" />
          <input type="range" id="drawSize" min="2" max="20" value="5" title="Tamanho do pincel" />
          <button class="btn btn-soft btn-sm" id="clearDrawBtn">Limpar</button>
          <button class="btn btn-primary btn-sm" id="saveDrawBtn"><i data-lucide="save"></i> Salvar desenho</button>
        </div>
      </div>
      <canvas class="draw-canvas" id="drawCanvas" width="720" height="360"></canvas>

      ${
        Store.data.drawings.length > 0
          ? `
          <h3 style="margin:20px 0 10px; font-size:1rem;">Seus Desenhos Salvos</h3>
          <div class="grid-4">
            ${Store.data.drawings
              .map(
                (d) => `
              <div style="position:relative; border-radius:var(--radius-md); overflow:hidden; border:1px solid var(--border-soft); background:#fff;">
                <img src="${d.dataUrl}" alt="Desenho salvo" style="width:100%; height:120px; object-fit:contain;" />
                <button class="icon-btn sm" data-del-draw="${d.id}" style="position:absolute; top:6px; right:6px;" title="Excluir"><i data-lucide="trash-2"></i></button>
              </div>
            `
              )
              .join('')}
          </div>
        `
          : ''
      }
    </div>
  `;
  if (window.lucide) lucide.createIcons({ nodes: [target] });

  const canvas = target.querySelector('#drawCanvas');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let drawing = false;
  const getPos = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointerdown', (e) => {
    drawing = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = getPos(e);
    ctx.strokeStyle = target.querySelector('#drawColor').value;
    ctx.lineWidth = Number(target.querySelector('#drawSize').value);
    ctx.lineCap = 'round';
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  });

  window.addEventListener('pointerup', () => {
    drawing = false;
  });

  target.querySelector('#clearDrawBtn').addEventListener('click', () => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  });

  target.querySelector('#saveDrawBtn').addEventListener('click', () => {
    Store.data.drawings.unshift({ id: uid(), dataUrl: canvas.toDataURL('image/png') });
    Store.save();
    showToast('Desenho salvo na galeria! 🎨', 'success');
    renderDrawingSpace(target);
  });

  target.querySelectorAll('[data-del-draw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.data.drawings = Store.data.drawings.filter((d) => d.id !== btn.dataset.delDraw);
      Store.save();
      renderDrawingSpace(target);
    });
  });
}
