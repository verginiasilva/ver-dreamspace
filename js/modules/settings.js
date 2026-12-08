/* ==========================================================================
   DreamSpace — Personalização (Settings) Module
   ========================================================================== */

function renderSettings(container) {
  const p = Store.data.profile;
  const order = p.dashboardOrder || ['stats', 'calendar', 'tasks', 'goals'];
  const labels = {
    stats: 'Cartões de Estatísticas',
    calendar: 'Calendário Interativo',
    tasks: 'Resumo de Tarefas',
    goals: 'Metas Pessoais',
  };

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h2>Personalização</h2>
        <p class="section-subtitle">Deixe o DreamSpace com a sua cara, cores e organização.</p>
      </div>
    </div>

    <div class="grid-2">
      <!-- Perfil -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i data-lucide="user-circle"></i> Perfil</div>
        </div>
        <div style="display:flex; align-items:center; gap:16px; margin-bottom:16px;">
          <img src="${p.avatar}" alt="Avatar" style="width:68px; height:68px; border-radius:50%; object-fit:cover; border:2px solid var(--accent);" />
          <div style="display:flex; flex-direction:column; gap:6px;">
            <label class="btn btn-soft btn-sm" style="cursor:pointer;">
              <i data-lucide="upload"></i> Alterar foto
              <input type="file" id="avatarInput" accept="image/*" hidden />
            </label>
            <button class="btn btn-sm" id="resetAvatarBtn" style="color:var(--text-muted);">Restaurar padrão</button>
          </div>
        </div>
        <form id="profileNameForm">
          <div class="form-group">
            <label class="form-label">Seu nome ou apelido</label>
            <input class="input" id="profileNameInput" value="${escapeHtml(p.name)}" required />
          </div>
          <button class="btn btn-primary btn-sm" type="submit">Salvar nome</button>
        </form>
      </div>

      <!-- Aparência e Temas -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i data-lucide="palette"></i> Aparência & Temas</div>
        </div>
        <div class="form-group">
          <label class="form-label">Modo Visual</label>
          <div style="display:flex; gap:8px;">
            <button class="tab-btn ${p.theme === 'light' ? 'active' : ''}" data-set-theme="light">☀️ Claro</button>
            <button class="tab-btn ${p.theme === 'dark' ? 'active' : ''}" data-set-theme="dark">🌙 Escuro</button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Paleta de Cores</label>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="tab-btn ${p.palette === 'dreamy' ? 'active' : ''}" data-set-palette="dreamy">🌸 Dreamy</button>
            <button class="tab-btn ${p.palette === 'lavender' ? 'active' : ''}" data-set-palette="lavender">💜 Lavanda</button>
            <button class="tab-btn ${p.palette === 'sakura' ? 'active' : ''}" data-set-palette="sakura">🌷 Sakura</button>
            <button class="tab-btn ${p.palette === 'sky' ? 'active' : ''}" data-set-palette="sky">☁️ Céu Pastel</button>
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Plano de Fundo Decorativo</label>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="tab-btn ${p.background === 'clouds' ? 'active' : ''}" data-set-bg="clouds">☁️ Nuvens & Flores</button>
            <button class="tab-btn ${p.background === 'stars' ? 'active' : ''}" data-set-bg="stars">✦ Apenas Estrelas</button>
            <button class="tab-btn ${p.background === 'minimal' ? 'active' : ''}" data-set-bg="minimal">✨ Minimalista</button>
          </div>
        </div>
      </div>

      <!-- Organização dos Cards -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i data-lucide="layout-list"></i> Organização do Dashboard</div>
        </div>
        <p style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:12px;">
          Reordene os blocos exibidos na tela inicial:
        </p>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${order
            .map(
              (key, idx) => `
            <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 12px; border-radius:var(--radius-md); background:var(--bg-surface-2); border:1px solid var(--border-soft);">
              <span style="font-weight:600; font-size:0.9rem;">${labels[key] || key}</span>
              <div style="display:flex; gap:4px;">
                <button class="icon-btn sm" data-move-card="${idx}:-1" ${idx === 0 ? 'disabled' : ''} aria-label="Mover para cima"><i data-lucide="arrow-up"></i></button>
                <button class="icon-btn sm" data-move-card="${idx}:1" ${idx === order.length - 1 ? 'disabled' : ''} aria-label="Mover para baixo"><i data-lucide="arrow-down"></i></button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <!-- Backup & Dados Locais -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i data-lucide="database"></i> Backup & Dados Locais</div>
        </div>
        <p style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:14px;">
          Seus dados ficam salvos no <code>localStorage</code> deste navegador. Se você limpar o cache/armazenamento do navegador, os dados locais serão perdidos. Exporte um backup regularmente!
        </p>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="exportBackupBtn">
            <i data-lucide="download"></i> Exportar JSON
          </button>
          <label class="btn btn-soft btn-sm" style="cursor:pointer;">
            <i data-lucide="upload"></i> Importar JSON
            <input type="file" id="importBackupInput" accept="application/json" hidden />
          </label>
          <button class="btn btn-danger btn-sm" id="resetAllBtn">
            <i data-lucide="rotate-ccw"></i> Restaurar Padrão
          </button>
        </div>
      </div>
    </div>
  `;

  if (window.lucide) lucide.createIcons({ nodes: [container] });

  container.querySelector('#profileNameForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = container.querySelector('#profileNameInput').value.trim();
    if (!val) return;
    Store.data.profile.name = val;
    Store.save();
    syncProfileUI();
    showToast('Nome atualizado!', 'success');
  });

  container.querySelector('#avatarInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    Store.data.profile.avatar = await fileToDataUrl(file);
    Store.save();
    syncProfileUI();
    renderSettings(container);
    showToast('Foto de perfil atualizada!', 'success');
  });

  container.querySelector('#resetAvatarBtn').addEventListener('click', () => {
    Store.data.profile.avatar = DEFAULT_AVATAR;
    Store.save();
    syncProfileUI();
    renderSettings(container);
  });

  container.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.data.profile.theme = btn.dataset.setTheme;
      Store.save();
      applyThemeAndPalette();
      renderSettings(container);
    });
  });

  container.querySelectorAll('[data-set-palette]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.data.profile.palette = btn.dataset.setPalette;
      Store.save();
      applyThemeAndPalette();
      renderSettings(container);
    });
  });

  container.querySelectorAll('[data-set-bg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.data.profile.background = btn.dataset.setBg;
      Store.save();
      applyThemeAndPalette();
      renderSettings(container);
    });
  });

  container.querySelectorAll('[data-move-card]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [idxStr, deltaStr] = btn.dataset.moveCard.split(':');
      const idx = Number(idxStr);
      const target = idx + Number(deltaStr);
      const arr = [...(Store.data.profile.dashboardOrder || ['stats', 'calendar', 'tasks', 'goals'])];
      if (target < 0 || target >= arr.length) return;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      Store.data.profile.dashboardOrder = arr;
      Store.save();
      renderSettings(container);
    });
  });

  container.querySelector('#exportBackupBtn').addEventListener('click', () => {
    Store.exportJSON();
    showToast('Backup exportado!', 'success');
  });

  container.querySelector('#importBackupInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await Store.importJSON(file);
      applyThemeAndPalette();
      syncProfileUI();
      renderSettings(container);
      showToast('Backup restaurado com sucesso!', 'success');
    } catch {
      showToast('Arquivo de backup inválido.', 'danger');
    }
  });

  container.querySelector('#resetAllBtn').addEventListener('click', () => {
    if (confirm('Tem certeza que deseja restaurar todos os dados para o padrão inicial?')) {
      Store.reset();
      applyThemeAndPalette();
      syncProfileUI();
      renderSettings(container);
      showToast('Dados restaurados!', 'info');
    }
  });
}
