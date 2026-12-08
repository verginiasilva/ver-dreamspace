/* ==========================================================================
   DreamSpace — Mural dos Sonhos (Vision Board) Module
   ========================================================================== */

let activeBoardId = null;

const BOARD_BACKGROUNDS = [
  { label: 'Dreamy Pastel', value: 'linear-gradient(135deg, #fde8f3 0%, #f1ecff 50%, #e9f5ff 100%)' },
  { label: 'Creme Suave', value: '#fff9f2' },
  { label: 'Lavanda', value: 'linear-gradient(135deg, #ede9fe, #fae8ff)' },
  { label: 'Céu Azul', value: 'linear-gradient(135deg, #e0f2fe, #f3e8ff)' },
  { label: 'Noite Estrelada', value: 'linear-gradient(135deg, #211b2f, #31254a)' },
];

function renderVisionBoard(container) {
  const boards = Store.data.visionBoards;
  if (!activeBoardId || !boards.some((b) => b.id === activeBoardId)) {
    activeBoardId = boards[0]?.id || null;
  }
  const board = boards.find((b) => b.id === activeBoardId);

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h2>Mural dos Sonhos</h2>
        <p class="section-subtitle">Arraste e reorganize imagens, frases e objetivos livremente.</p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-soft" id="newBoardBtn"><i data-lucide="folder-plus"></i> Novo mural</button>
        ${board ? `<button class="btn btn-primary" id="addVisionItemBtn"><i data-lucide="plus"></i> Adicionar elemento</button>` : ''}
      </div>
    </div>

    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
      <div class="tabs" style="margin-bottom:0;">
        ${boards
          .map(
            (b) => `<button class="tab-btn ${b.id === activeBoardId ? 'active' : ''}" data-board-id="${b.id}">${escapeHtml(b.name)}</button>`
          )
          .join('')}
      </div>
      ${
        board
          ? `
        <div style="display:flex; gap:8px; align-items:center;">
          <select class="select" id="boardBgSelect" style="width:auto;" title="Fundo do mural">
            ${BOARD_BACKGROUNDS.map(
              (bg) => `<option value="${bg.value}" ${board.background === bg.value ? 'selected' : ''}>🎨 ${bg.label}</option>`
            ).join('')}
          </select>
          ${
            boards.length > 1
              ? `<button class="icon-btn sm" id="delBoardBtn" title="Excluir mural"><i data-lucide="trash-2"></i></button>`
              : ''
          }
        </div>
      `
          : ''
      }
    </div>

    ${
      !board
        ? `<div class="card empty-state"><p>Crie seu primeiro mural!</p></div>`
        : `
        <div class="vision-canvas" id="visionCanvas" style="background: ${board.background};">
          ${board.items
            .map(
              (item) => `
            <div class="vision-item" data-item-id="${item.id}" style="left:${item.x}px; top:${item.y}px; z-index:${item.z || 1}; background:${item.color || '#ffffff'}; color:#3b3146;">
              <div class="vision-item-actions">
                <button class="icon-btn sm" data-del-vitem="${item.id}" title="Remover"><i data-lucide="x"></i></button>
              </div>
              ${item.image ? `<img src="${item.image}" alt="Inspiração" />` : ''}
              ${
                item.text
                  ? `<p style="font-size:0.9rem; font-weight:${item.type === 'quote' ? '600' : '500'}; font-family:${
                      item.type === 'quote' ? 'var(--font-hand)' : 'var(--font-sans)'
                    }; font-size:${item.type === 'quote' ? '1.15rem' : '0.88rem'};">${escapeHtml(item.text)}</p>`
                  : ''
              }
            </div>
          `
            )
            .join('')}
        </div>
      `
    }
  `;

  if (window.lucide) lucide.createIcons({ nodes: [container] });

  container.querySelectorAll('[data-board-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeBoardId = btn.dataset.boardId;
      renderVisionBoard(container);
    });
  });

  container.querySelector('#boardBgSelect')?.addEventListener('change', (e) => {
    board.background = e.target.value;
    Store.save();
    renderVisionBoard(container);
  });

  container.querySelector('#delBoardBtn')?.addEventListener('click', () => {
    if (confirm(`Excluir o mural "${board.name}"?`)) {
      Store.data.visionBoards = Store.data.visionBoards.filter((b) => b.id !== board.id);
      activeBoardId = Store.data.visionBoards[0]?.id || null;
      Store.save();
      renderVisionBoard(container);
    }
  });

  container.querySelector('#newBoardBtn').addEventListener('click', () => {
    openModal(
      'Novo Mural dos Sonhos',
      `
      <form id="newBoardForm">
        <div class="form-group">
          <label class="form-label">Nome do mural</label>
          <input class="input" name="name" required placeholder="Ex: Viagens, Carreira, Bem-estar..." />
        </div>
        <button class="btn btn-primary" type="submit" style="width:100%;">Criar Mural</button>
      </form>
    `
    );
    document.getElementById('newBoardForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const nb = {
        id: uid(),
        name: new FormData(e.target).get('name').trim(),
        background: BOARD_BACKGROUNDS[0].value,
        items: [],
      };
      Store.data.visionBoards.push(nb);
      activeBoardId = nb.id;
      Store.save();
      closeModal();
      renderVisionBoard(container);
    });
  });

  container.querySelector('#addVisionItemBtn')?.addEventListener('click', () => {
    let imgData = '';
    openModal(
      'Adicionar ao Mural',
      `
      <form id="vItemForm">
        <div class="form-group">
          <label class="form-label">Tipo</label>
          <select class="select" name="type">
            <option value="goal">🎯 Objetivo / Sonho</option>
            <option value="quote">✨ Frase Inspiradora</option>
            <option value="image">🖼️ Imagem</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Texto / Legenda</label>
          <textarea class="textarea" name="text" rows="3" placeholder="Escreva sua frase ou objetivo..."></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Cor do cartão</label>
          <select class="select" name="color">
            <option value="#ffffff">Branco</option>
            <option value="#fde8f3">Rosa Bebê</option>
            <option value="#f1ecff">Lilás</option>
            <option value="#e9f5ff">Azul Pastel</option>
            <option value="#fff9f2">Creme</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Imagem (opcional)</label>
          <input class="input" type="file" id="vItemImgInput" accept="image/*" />
        </div>
        <button class="btn btn-primary" type="submit" style="width:100%;">Adicionar</button>
      </form>
    `
    );

    document.getElementById('vItemImgInput').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) imgData = await fileToDataUrl(file);
    });

    document.getElementById('vItemForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const maxZ = board.items.reduce((m, i) => Math.max(m, i.z || 1), 1);
      board.items.push({
        id: uid(),
        type: fd.get('type'),
        text: fd.get('text').trim(),
        color: fd.get('color'),
        image: imgData,
        x: 24 + (board.items.length * 24) % 240,
        y: 24 + (board.items.length * 20) % 180,
        z: maxZ + 1,
      });
      Store.save();
      closeModal();
      renderVisionBoard(container);
    });
  });

  // Delete item
  container.querySelectorAll('[data-del-vitem]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      board.items = board.items.filter((i) => i.id !== btn.dataset.delVitem);
      Store.save();
      renderVisionBoard(container);
    });
  });

  // Drag & Drop (Pointer Events)
  const canvas = container.querySelector('#visionCanvas');
  if (canvas) {
    let dragging = null;
    let offsetX = 0;
    let offsetY = 0;

    canvas.querySelectorAll('.vision-item').forEach((el) => {
      el.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        dragging = el;
        el.setPointerCapture(e.pointerId);
        const rect = el.getBoundingClientRect();
        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;

        const maxZ = board.items.reduce((m, i) => Math.max(m, i.z || 1), 1);
        const item = board.items.find((i) => i.id === el.dataset.itemId);
        if (item) {
          item.z = maxZ + 1;
          el.style.zIndex = item.z;
        }
      });

      el.addEventListener('pointermove', (e) => {
        if (!dragging || dragging !== el) return;
        const cRect = canvas.getBoundingClientRect();
        const x = Math.max(0, Math.min(cRect.width - el.offsetWidth, e.clientX - cRect.left - offsetX));
        const y = Math.max(0, Math.min(cRect.height - el.offsetHeight, e.clientY - cRect.top - offsetY));
        el.style.left = `${Math.round(x)}px`;
        el.style.top = `${Math.round(y)}px`;
      });

      el.addEventListener('pointerup', () => {
        if (!dragging || dragging !== el) return;
        const item = board.items.find((i) => i.id === el.dataset.itemId);
        if (item) {
          item.x = parseInt(el.style.left, 10) || 0;
          item.y = parseInt(el.style.top, 10) || 0;
          Store.save();
        }
        dragging = null;
      });
    });
  }
}
