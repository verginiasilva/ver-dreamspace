/* ==========================================================================
   DreamSpace — Lista de Desejos Module
   ========================================================================== */

const WISH_CATS = [
  { id: 'all', label: '✨ Todos' },
  { id: 'lugares', label: '✈️ Lugares' },
  { id: 'filmes', label: '🎬 Filmes & Séries' },
  { id: 'livros', label: '📚 Livros' },
  { id: 'experiencias', label: '🌸 Experiências' },
  { id: 'produtos', label: '🛍️ Produtos' },
];

let wishActiveCat = 'all';

function renderWishlist(container) {
  const items = Store.data.wishlist.filter((w) => (wishActiveCat === 'all' ? true : w.category === wishActiveCat));

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h2>Lista de Desejos</h2>
        <p class="section-subtitle">Guarde lugares, filmes, livros, experiências e sonhos para realizar.</p>
      </div>
      <button class="btn btn-primary" id="addWishBtn">
        <i data-lucide="plus"></i> Novo desejo
      </button>
    </div>

    <div class="tabs">
      ${WISH_CATS.map(
        (c) => `<button class="tab-btn ${wishActiveCat === c.id ? 'active' : ''}" data-wish-cat="${c.id}">${c.label}</button>`
      ).join('')}
    </div>

    ${
      items.length === 0
        ? `<div class="card empty-state"><i data-lucide="heart"></i><p>Nenhum desejo nesta categoria ainda.</p></div>`
        : `
        <div class="grid-3">
          ${items
            .map((w) => {
              const catObj = WISH_CATS.find((c) => c.id === w.category) || WISH_CATS[0];
              return `
                <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:12px; opacity:${w.done ? '0.78' : '1'};">
                  <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                      <span class="badge ${w.done ? 'badge-green' : 'badge-pink'}">${catObj.label}</span>
                      <button class="icon-btn sm" data-del-wish="${w.id}" title="Excluir"><i data-lucide="trash-2"></i></button>
                    </div>
                    <h3 style="font-size:1.05rem; ${w.done ? 'text-decoration:line-through;' : ''}">${escapeHtml(w.title)}</h3>
                    ${w.notes ? `<p style="font-size:0.86rem; color:var(--text-secondary); margin-top:4px;">${escapeHtml(w.notes)}</p>` : ''}
                  </div>
                  <button class="btn btn-sm ${w.done ? 'btn-soft' : 'btn-primary'}" data-toggle-wish="${w.id}">
                    <i data-lucide="${w.done ? 'rotate-ccw' : 'check'}"></i>
                    ${w.done ? 'Realizado!' : 'Marcar como realizado'}
                  </button>
                </div>
              `;
            })
            .join('')}
        </div>
      `
    }
  `;

  if (window.lucide) lucide.createIcons({ nodes: [container] });

  container.querySelectorAll('[data-wish-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      wishActiveCat = btn.dataset.wishCat;
      renderWishlist(container);
    });
  });

  container.querySelectorAll('[data-toggle-wish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = Store.data.wishlist.find((w) => w.id === btn.dataset.toggleWish);
      if (item) {
        item.done = !item.done;
        Store.save();
        if (item.done) showToast('Desejo realizado! 🎉', 'success');
        renderWishlist(container);
      }
    });
  });

  container.querySelectorAll('[data-del-wish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.data.wishlist = Store.data.wishlist.filter((w) => w.id !== btn.dataset.delWish);
      Store.save();
      renderWishlist(container);
    });
  });

  container.querySelector('#addWishBtn').addEventListener('click', () => {
    openModal(
      'Adicionar à Lista de Desejos',
      `
      <form id="wishForm">
        <div class="form-group">
          <label class="form-label">Categoria</label>
          <select class="select" name="category">
            ${WISH_CATS.filter((c) => c.id !== 'all')
              .map((c) => `<option value="${c.id}" ${wishActiveCat === c.id ? 'selected' : ''}>${c.label}</option>`)
              .join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">O que você deseja?</label>
          <input class="input" name="title" required placeholder="Ex: Conhecer Paris, Ler Orgulho e Preconceito..." />
        </div>
        <div class="form-group">
          <label class="form-label">Detalhes / Notas (opcional)</label>
          <textarea class="textarea" name="notes" rows="3" placeholder="Por que isso é especial para você?"></textarea>
        </div>
        <button class="btn btn-primary" type="submit" style="width:100%;">Salvar Desejo</button>
      </form>
    `
    );

    document.getElementById('wishForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      Store.data.wishlist.unshift({
        id: uid(),
        category: fd.get('category'),
        title: fd.get('title').trim(),
        notes: fd.get('notes').trim(),
        done: false,
      });
      Store.save();
      closeModal();
      showToast('Desejo adicionado!', 'success');
      renderWishlist(container);
    });
  });
}
