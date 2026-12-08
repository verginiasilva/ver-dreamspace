/* ==========================================================================
   DreamSpace — Cápsula do Tempo Module
   ========================================================================== */

function getDaysRemaining(openDateISO) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(openDateISO + 'T00:00:00');
  const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  return diff;
}

function renderTimeCapsule(container) {
  const capsules = [...Store.data.capsules].sort((a, b) => (a.openDate > b.openDate ? 1 : -1));

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h2>Cápsula do Tempo</h2>
        <p class="section-subtitle">Escreva cartas para o seu eu do futuro e desbloqueie apenas na data escolhida.</p>
      </div>
      <button class="btn btn-primary" id="newCapsuleBtn">
        <i data-lucide="plus"></i> Nova carta
      </button>
    </div>

    ${
      capsules.length === 0
        ? `<div class="card empty-state"><i data-lucide="hourglass"></i><p>Nenhuma cápsula do tempo criada ainda.</p></div>`
        : `
        <div class="grid-3">
          ${capsules
            .map((c) => {
              const days = getDaysRemaining(c.openDate);
              const unlocked = days <= 0;
              return `
                <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:14px;">
                  <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                      <span class="badge ${unlocked ? 'badge-green' : 'badge-amber'}">
                        ${unlocked ? '🔓 Desbloqueada' : `🔒 Faltam ${days} dia(s)`}
                      </span>
                      <button class="icon-btn sm" data-del-capsule="${c.id}" title="Excluir"><i data-lucide="trash-2"></i></button>
                    </div>
                    <h3 style="font-size:1.1rem; margin-bottom:4px;">${escapeHtml(c.title)}</h3>
                    <p style="font-size:0.82rem; color:var(--text-muted);">
                      Abertura em: <strong>${formatDateBR(c.openDate)}</strong>
                    </p>
                  </div>

                  ${
                    unlocked
                      ? `
                      <div style="padding:12px; border-radius:var(--radius-md); background:var(--bg-surface-2); border:1px solid var(--border-soft);">
                        ${c.image ? `<img src="${c.image}" alt="Lembrança" style="width:100%; max-height:160px; object-fit:cover; border-radius:var(--radius-sm); margin-bottom:8px;" />` : ''}
                        <p style="font-size:0.9rem; white-space:pre-line;">${escapeHtml(c.message)}</p>
                      </div>
                    `
                      : `
                      <div style="padding:18px; border-radius:var(--radius-md); background:var(--lilac-soft); text-align:center; color:var(--text-secondary); font-size:0.86rem;">
                        <i data-lucide="lock" style="width:24px; height:24px; margin:0 auto 6px; display:block; color:var(--accent);"></i>
                        Conteúdo selado até ${formatDateBR(c.openDate)}
                      </div>
                    `
                  }
                </div>
              `;
            })
            .join('')}
        </div>
      `
    }
  `;

  if (window.lucide) lucide.createIcons({ nodes: [container] });

  container.querySelectorAll('[data-del-capsule]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (confirm('Excluir esta cápsula do tempo?')) {
        Store.data.capsules = Store.data.capsules.filter((c) => c.id !== btn.dataset.delCapsule);
        Store.save();
        renderTimeCapsule(container);
      }
    });
  });

  container.querySelector('#newCapsuleBtn').addEventListener('click', () => {
    let imgData = '';
    openModal(
      'Nova Cápsula do Tempo',
      `
      <form id="capsuleForm">
        <div class="form-group">
          <label class="form-label">Título da carta</label>
          <input class="input" name="title" required placeholder="Ex: Para mim em 2027" />
        </div>
        <div class="form-group">
          <label class="form-label">Data de abertura</label>
          <input class="input" type="date" name="openDate" min="${addDaysISO(1)}" value="${addDaysISO(30)}" required />
        </div>
        <div class="form-group">
          <label class="form-label">Mensagem para o futuro</label>
          <textarea class="textarea" name="message" rows="5" required placeholder="Querido eu do futuro..."></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Imagem / Lembrança (opcional)</label>
          <input class="input" type="file" id="capsuleImgInput" accept="image/*" />
        </div>
        <button class="btn btn-primary" type="submit" style="width:100%;">Selar Cápsula 🔒</button>
      </form>
    `
    );

    document.getElementById('capsuleImgInput').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) imgData = await fileToDataUrl(file);
    });

    document.getElementById('capsuleForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      Store.data.capsules.push({
        id: uid(),
        title: fd.get('title').trim(),
        openDate: fd.get('openDate'),
        message: fd.get('message').trim(),
        image: imgData,
        createdAt: todayISO(),
      });
      Store.save();
      closeModal();
      showToast('Cápsula selada com sucesso! 🔒', 'success');
      renderTimeCapsule(container);
    });
  });
}
