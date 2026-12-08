/* ==========================================================================
   DreamSpace — Diário Pessoal Module
   ========================================================================== */

const MOODS = ['🌸 Grata', '✨ Inspirada', '☁️ Calma', '🌷 Feliz', '🌧️ Sensível', '⚡ Motivada'];
let diaryFilterDate = '';

function renderDiary(container) {
  const entries = Store.data.diary
    .filter((e) => (!diaryFilterDate ? true : e.date === diaryFilterDate))
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h2>Diário Pessoal</h2>
        <p class="section-subtitle">Registre seus pensamentos, sentimentos e fotografias especiais.</p>
      </div>
      <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
        <input type="date" class="input" id="diaryDateFilter" value="${diaryFilterDate}" style="width:auto;" title="Consultar por data" />
        ${diaryFilterDate ? `<button class="btn btn-soft btn-sm" id="clearDiaryFilter">Limpar filtro</button>` : ''}
        <button class="btn btn-primary" id="newDiaryBtn">
          <i data-lucide="plus"></i> Nova entrada
        </button>
      </div>
    </div>

    ${
      entries.length === 0
        ? `
        <div class="card empty-state">
          <i data-lucide="book-open"></i>
          <p>Nenhuma entrada encontrada${diaryFilterDate ? ` para ${formatDateBR(diaryFilterDate)}` : ''}.</p>
        </div>
      `
        : `
        <div class="grid-2">
          ${entries
            .map(
              (entry) => `
            <article class="card" style="display:flex; flex-direction:column; gap:12px;">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
                <div>
                  <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:6px;">
                    <span class="badge">${formatDateBR(entry.date)}</span>
                    <span class="badge badge-pink">${escapeHtml(entry.mood)}</span>
                  </div>
                  <h3 style="font-size:1.15rem;">${escapeHtml(entry.title)}</h3>
                </div>
                <div style="display:flex; gap:6px;">
                  <button class="icon-btn sm" data-edit-diary="${entry.id}" title="Editar"><i data-lucide="pencil"></i></button>
                  <button class="icon-btn sm" data-del-diary="${entry.id}" title="Excluir"><i data-lucide="trash-2"></i></button>
                </div>
              </div>
              ${
                entry.photo
                  ? `<img src="${entry.photo}" alt="Foto do diário" style="width:100%; max-height:240px; object-fit:cover; border-radius:var(--radius-md);" />`
                  : ''
              }
              <p style="color:var(--text-secondary); white-space:pre-line; font-size:0.94rem;">${escapeHtml(entry.content)}</p>
            </article>
          `
            )
            .join('')}
        </div>
      `
    }
  `;

  if (window.lucide) lucide.createIcons({ nodes: [container] });

  container.querySelector('#diaryDateFilter')?.addEventListener('change', (e) => {
    diaryFilterDate = e.target.value;
    renderDiary(container);
  });

  container.querySelector('#clearDiaryFilter')?.addEventListener('click', () => {
    diaryFilterDate = '';
    renderDiary(container);
  });

  container.querySelector('#newDiaryBtn').addEventListener('click', () => openDiaryModal(null, container));

  container.querySelectorAll('[data-edit-diary]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = Store.data.diary.find((d) => d.id === btn.dataset.editDiary);
      if (item) openDiaryModal(item, container);
    });
  });

  container.querySelectorAll('[data-del-diary]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (confirm('Excluir este registro do diário?')) {
        Store.data.diary = Store.data.diary.filter((d) => d.id !== btn.dataset.delDiary);
        Store.save();
        showToast('Registro excluído.', 'info');
        renderDiary(container);
      }
    });
  });
}

function openDiaryModal(existing, container) {
  let currentPhoto = existing?.photo || '';
  openModal(
    existing ? 'Editar Registro' : 'Nova Entrada no Diário',
    `
    <form id="diaryForm">
      <div class="grid-2" style="gap:10px;">
        <div class="form-group">
          <label class="form-label">Data</label>
          <input class="input" type="date" name="date" value="${existing?.date || todayISO()}" required />
        </div>
        <div class="form-group">
          <label class="form-label">Sentimento do dia</label>
          <select class="select" name="mood">
            ${MOODS.map((m) => `<option value="${m}" ${existing?.mood === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Título</label>
        <input class="input" name="title" value="${escapeHtml(existing?.title || '')}" placeholder="Como foi o seu dia?" required />
      </div>
      <div class="form-group">
        <label class="form-label">Texto</label>
        <textarea class="textarea" name="content" rows="5" placeholder="Escreva livremente..." required>${escapeHtml(existing?.content || '')}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Fotografia (opcional)</label>
        <input class="input" type="file" id="diaryPhotoInput" accept="image/*" />
        <div id="diaryPhotoPreview" style="margin-top:8px;">
          ${currentPhoto ? `<img src="${currentPhoto}" style="max-height:140px; border-radius:var(--radius-sm);" />` : ''}
        </div>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Salvar</button>
    </form>
  `
  );

  document.getElementById('diaryPhotoInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    currentPhoto = await fileToDataUrl(file);
    document.getElementById('diaryPhotoPreview').innerHTML = `<img src="${currentPhoto}" style="max-height:140px; border-radius:var(--radius-sm);" />`;
  });

  document.getElementById('diaryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      id: existing ? existing.id : uid(),
      date: fd.get('date'),
      mood: fd.get('mood'),
      title: fd.get('title').trim(),
      content: fd.get('content').trim(),
      photo: currentPhoto,
    };

    if (existing) {
      const idx = Store.data.diary.findIndex((d) => d.id === existing.id);
      if (idx >= 0) Store.data.diary[idx] = payload;
    } else {
      Store.data.diary.push(payload);
    }
    Store.save();
    closeModal();
    showToast('Diário salvo!', 'success');
    renderDiary(container);
  });
}
