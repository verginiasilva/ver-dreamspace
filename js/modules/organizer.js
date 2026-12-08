/* ==========================================================================
   DreamSpace — Organizador Pessoal Module
   ========================================================================== */

let orgFilterStatus = 'all';
let orgFilterCat = 'all';
let orgFilterDate = '';

function renderOrganizer(container) {
  const data = Store.data;
  const tasks = data.tasks.filter((t) => {
    if (orgFilterStatus === 'pending' && t.done) return false;
    if (orgFilterStatus === 'done' && !t.done) return false;
    if (orgFilterCat !== 'all' && t.category !== orgFilterCat) return false;
    if (orgFilterDate && t.dueDate !== orgFilterDate) return false;
    return true;
  });

  const total = data.tasks.length;
  const doneCount = data.tasks.filter((t) => t.done).length;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;

  const prioBadge = {
    alta: 'badge-danger',
    media: 'badge-amber',
    baixa: 'badge-blue',
  };

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h2>Organizador Pessoal</h2>
        <p class="section-subtitle">Gerencie tarefas, prazos, prioridades e categorias personalizadas.</p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-soft" id="manageCatsBtn"><i data-lucide="folder-plus"></i> Categorias</button>
        <button class="btn btn-primary" id="addTaskBtn"><i data-lucide="plus"></i> Nova tarefa</button>
      </div>
    </div>

    <div class="card" style="margin-bottom: 18px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; font-size:0.9rem;">
        <strong>Progresso Geral</strong>
        <span>${doneCount} de ${total} concluídas (${pct}%)</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
    </div>

    <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; margin-bottom: 18px;">
      <button class="tab-btn ${orgFilterStatus === 'all' ? 'active' : ''}" data-org-status="all">Todas</button>
      <button class="tab-btn ${orgFilterStatus === 'pending' ? 'active' : ''}" data-org-status="pending">Pendentes</button>
      <button class="tab-btn ${orgFilterStatus === 'done' ? 'active' : ''}" data-org-status="done">Concluídas</button>

      <select class="select" id="orgCatSelect" style="width:auto;">
        <option value="all">Todas as categorias</option>
        ${data.categories.map((c) => `<option value="${escapeHtml(c)}" ${orgFilterCat === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
      </select>

      <input type="date" class="input" id="orgDateFilter" value="${orgFilterDate}" style="width:auto;" title="Filtrar por prazo" />
      ${orgFilterDate ? `<button class="btn btn-soft btn-sm" id="clearOrgDate">Limpar data</button>` : ''}
    </div>

    ${
      tasks.length === 0
        ? `<div class="card empty-state"><i data-lucide="check-square"></i><p>Nenhuma tarefa encontrada com esses filtros.</p></div>`
        : `
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${tasks
            .map(
              (t) => `
            <div class="card" style="padding:14px 18px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
              <label style="display:flex; align-items:center; gap:12px; cursor:pointer; flex:1; min-width:220px;">
                <input type="checkbox" data-toggle-task="${t.id}" ${t.done ? 'checked' : ''} style="width:18px; height:18px;" />
                <div>
                  <div style="font-weight:600; ${t.done ? 'text-decoration:line-through; color:var(--text-muted);' : ''}">
                    ${escapeHtml(t.title)}
                  </div>
                  <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:4px;">
                    <span class="badge">${escapeHtml(t.category)}</span>
                    <span class="badge ${prioBadge[t.priority] || ''}">${t.priority.toUpperCase()}</span>
                    ${t.dueDate ? `<span class="badge badge-pink">📅 ${formatDateBR(t.dueDate)}</span>` : ''}
                  </div>
                </div>
              </label>
              <button class="icon-btn sm" data-del-task="${t.id}" title="Excluir tarefa"><i data-lucide="trash-2"></i></button>
            </div>
          `
            )
            .join('')}
        </div>
      `
    }
  `;

  if (window.lucide) lucide.createIcons({ nodes: [container] });

  container.querySelectorAll('[data-org-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      orgFilterStatus = btn.dataset.orgStatus;
      renderOrganizer(container);
    });
  });

  container.querySelector('#orgCatSelect').addEventListener('change', (e) => {
    orgFilterCat = e.target.value;
    renderOrganizer(container);
  });

  container.querySelector('#orgDateFilter').addEventListener('change', (e) => {
    orgFilterDate = e.target.value;
    renderOrganizer(container);
  });

  container.querySelector('#clearOrgDate')?.addEventListener('click', () => {
    orgFilterDate = '';
    renderOrganizer(container);
  });

  container.querySelectorAll('[data-toggle-task]').forEach((chk) => {
    chk.addEventListener('change', () => {
      const task = Store.data.tasks.find((t) => t.id === chk.dataset.toggleTask);
      if (task) {
        task.done = chk.checked;
        Store.save();
        renderOrganizer(container);
      }
    });
  });

  container.querySelectorAll('[data-del-task]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.data.tasks = Store.data.tasks.filter((t) => t.id !== btn.dataset.delTask);
      Store.save();
      renderOrganizer(container);
    });
  });

  container.querySelector('#addTaskBtn').addEventListener('click', () => {
    openModal(
      'Nova Tarefa',
      `
      <form id="taskForm">
        <div class="form-group">
          <label class="form-label">Título da tarefa</label>
          <input class="input" name="title" required placeholder="Ex: Estudar inglês, Comprar flores..." />
        </div>
        <div class="grid-2" style="gap:10px;">
          <div class="form-group">
            <label class="form-label">Categoria</label>
            <select class="select" name="category">
              ${Store.data.categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Prioridade</label>
            <select class="select" name="priority">
              <option value="alta">Alta</option>
              <option value="media" selected>Média</option>
              <option value="baixa">Baixa</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Prazo (opcional)</label>
          <input class="input" type="date" name="dueDate" value="${todayISO()}" />
        </div>
        <button class="btn btn-primary" type="submit" style="width:100%;">Adicionar Tarefa</button>
      </form>
    `
    );

    document.getElementById('taskForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      Store.data.tasks.unshift({
        id: uid(),
        title: fd.get('title').trim(),
        category: fd.get('category'),
        priority: fd.get('priority'),
        dueDate: fd.get('dueDate'),
        done: false,
      });
      Store.save();
      closeModal();
      showToast('Tarefa criada!', 'success');
      renderOrganizer(container);
    });
  });

  container.querySelector('#manageCatsBtn').addEventListener('click', () => {
    openModal(
      'Categorias Personalizadas',
      `
      <form id="catForm" style="display:flex; gap:8px; margin-bottom:14px;">
        <input class="input" name="catName" placeholder="Nova categoria..." required />
        <button class="btn btn-primary btn-sm" type="submit">Adicionar</button>
      </form>
      <div style="display:flex; flex-wrap:wrap; gap:8px;">
        ${Store.data.categories
          .map(
            (c) => `
          <span class="badge" style="padding:6px 12px; gap:8px;">
            ${escapeHtml(c)}
            ${Store.data.categories.length > 1 ? `<button type="button" data-del-cat="${escapeHtml(c)}" style="font-weight:700;">×</button>` : ''}
          </span>
        `
          )
          .join('')}
      </div>
    `
    );

    document.getElementById('catForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = new FormData(e.target).get('catName').trim();
      if (name && !Store.data.categories.includes(name)) {
        Store.data.categories.push(name);
        Store.save();
        closeModal();
        renderOrganizer(container);
      }
    });

    document.querySelectorAll('[data-del-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.data.categories = Store.data.categories.filter((c) => c !== btn.dataset.delCat);
        Store.save();
        closeModal();
        renderOrganizer(container);
      });
    });
  });
}
