/* ==========================================================================
   DreamSpace — Dashboard Module
   ========================================================================== */

const QUOTES = [
  'Pequenos passos todos os dias constroem grandes universos. ✨',
  'Floresça no seu próprio tempo, sem pressa e com carinho. 🌸',
  'Sua criatividade é a magia que transforma ideias em realidade. 🪄',
  'Respire fundo: hoje é uma nova página em branco para você escrever. 📖',
  'Celebre cada pequena vitória — todas elas importam. 🌷',
  'Sonhe alto, organize com calma e confie no seu processo. ☁️',
];

let dashCalDate = new Date();
let dashSelectedISO = todayISO();
let dashQuoteIdx = Math.floor(Math.random() * QUOTES.length);
let dashChartInstance = null;

function getGreetingPrefix() {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

function renderDashboard(container) {
  const data = Store.data;
  const tasks = data.tasks;
  const doneCount = tasks.filter((t) => t.done).length;
  const pendingCount = tasks.length - doneCount;
  const goalsAvg = data.goals.length
    ? Math.round(
        (data.goals.reduce((acc, g) => acc + Math.min(1, g.current / Math.max(1, g.target)), 0) /
          data.goals.length) *
          100
      )
    : 0;

  const order = data.profile.dashboardOrder || ['stats', 'calendar', 'tasks', 'goals'];

  const blocks = {
    stats: `
      <div class="grid-4" style="margin-bottom: 20px;">
        <div class="card stat-card">
          <div class="stat-icon" style="background: var(--pink-soft); color: #db2777;">
            <i data-lucide="check-circle-2"></i>
          </div>
          <div>
            <div class="stat-value">${doneCount}/${tasks.length}</div>
            <div class="stat-label">Tarefas concluídas</div>
          </div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon" style="background: var(--lilac-soft); color: #7c3aed;">
            <i data-lucide="book-heart"></i>
          </div>
          <div>
            <div class="stat-value">${data.diary.length}</div>
            <div class="stat-label">Registros no diário</div>
          </div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon" style="background: var(--blue-soft); color: #2563eb;">
            <i data-lucide="heart"></i>
          </div>
          <div>
            <div class="stat-value">${data.wishlist.filter((w) => w.done).length}/${data.wishlist.length}</div>
            <div class="stat-label">Desejos realizados</div>
          </div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon" style="background: var(--success-soft); color: #059669;">
            <i data-lucide="target"></i>
          </div>
          <div>
            <div class="stat-value">${goalsAvg}%</div>
            <div class="stat-label">Progresso das metas</div>
          </div>
        </div>
      </div>
    `,
    calendar: renderDashCalendarCard(data),
    tasks: renderDashTasksCard(tasks, doneCount, pendingCount),
    goals: renderDashGoalsCard(data.goals),
  };

  container.innerHTML = `
    <section class="hero-banner">
      <div>
        <span class="badge" style="margin-bottom: 8px;">✨ Seu pequeno universo digital</span>
        <h2 style="font-size: 1.7rem; margin-bottom: 6px;">
          ${getGreetingPrefix()}, ${escapeHtml(data.profile.name)}!
        </h2>
        <p class="hero-quote" id="dashQuoteText">${QUOTES[dashQuoteIdx]}</p>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn btn-soft" id="newQuoteBtn">
          <i data-lucide="refresh-cw"></i> Nova frase
        </button>
        <button class="btn btn-primary" data-nav="diary">
          <i data-lucide="pen-line"></i> Escrever no diário
        </button>
      </div>
    </section>

    ${order.includes('stats') ? blocks.stats : ''}

    <div class="grid-2" style="margin-bottom: 20px;">
      ${order.filter((k) => k !== 'stats').map((k) => blocks[k] || '').join('')}
    </div>
  `;

  if (window.lucide) lucide.createIcons({ nodes: [container] });
  bindDashboardEvents(container, pendingCount, doneCount);
}

function renderDashCalendarCard(data) {
  const year = dashCalDate.getFullYear();
  const month = dashCalDate.getMonth();
  const monthName = dashCalDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = todayISO();

  const eventDates = new Set([
    ...data.tasks.map((t) => t.dueDate).filter(Boolean),
    ...data.diary.map((d) => d.date).filter(Boolean),
  ]);

  let daysHtml = '';
  for (let i = 0; i < firstDay; i++) {
    daysHtml += `<div class="cal-day empty"></div>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const cls = [
      'cal-day',
      iso === today ? 'today' : '',
      iso === dashSelectedISO ? 'selected' : '',
      eventDates.has(iso) ? 'has-dot' : '',
    ]
      .filter(Boolean)
      .join(' ');
    daysHtml += `<button class="${cls}" data-cal-day="${iso}">${d}</button>`;
  }

  const dayTasks = data.tasks.filter((t) => t.dueDate === dashSelectedISO);
  const dayDiary = data.diary.filter((d) => d.date === dashSelectedISO);

  return `
    <div class="card">
      <div class="card-header">
        <div class="card-title"><i data-lucide="calendar-heart"></i> Calendário</div>
        <div style="display:flex; gap:6px; align-items:center;">
          <button class="icon-btn sm" id="calPrevBtn" aria-label="Mês anterior"><i data-lucide="chevron-left"></i></button>
          <span style="font-size:0.86rem; font-weight:600; text-transform:capitalize;">${monthName}</span>
          <button class="icon-btn sm" id="calNextBtn" aria-label="Próximo mês"><i data-lucide="chevron-right"></i></button>
        </div>
      </div>
      <div class="cal-grid" style="margin-bottom: 14px;">
        <div class="cal-weekday">D</div><div class="cal-weekday">S</div><div class="cal-weekday">T</div>
        <div class="cal-weekday">Q</div><div class="cal-weekday">Q</div><div class="cal-weekday">S</div>
        <div class="cal-weekday">S</div>
        ${daysHtml}
      </div>
      <div style="padding-top: 10px; border-top: 1px solid var(--border-soft); font-size:0.84rem;">
        <strong>Dia ${formatDateBR(dashSelectedISO)}:</strong>
        ${
          dayTasks.length === 0 && dayDiary.length === 0
            ? `<span style="color:var(--text-muted);"> Nenhum compromisso ou registro.</span>`
            : `
              <ul style="margin-top:6px; padding-left:18px; color:var(--text-secondary);">
                ${dayTasks.map((t) => `<li>Tarefa: ${escapeHtml(t.title)} ${t.done ? '✅' : ''}</li>`).join('')}
                ${dayDiary.map((d) => `<li>Diário: ${escapeHtml(d.title)} (${escapeHtml(d.mood)})</li>`).join('')}
              </ul>
            `
        }
      </div>
    </div>
  `;
}

function renderDashTasksCard(tasks) {
  const recent = tasks.slice(0, 5);
  return `
    <div class="card">
      <div class="card-header">
        <div class="card-title"><i data-lucide="list-checks"></i> Resumo de Tarefas</div>
        <button class="btn btn-soft btn-sm" data-nav="organizer">Ver todas</button>
      </div>
      <div style="display:flex; align-items:center; gap:18px; flex-wrap:wrap; margin-bottom: 12px;">
        <div style="width:110px; height:110px; flex-shrink:0;">
          <canvas id="dashTasksChart"></canvas>
        </div>
        <div style="flex:1; min-width:180px; display:flex; flex-direction:column; gap:8px;">
          ${
            recent.length === 0
              ? `<p style="color:var(--text-muted); font-size:0.86rem;">Nenhuma tarefa criada ainda.</p>`
              : recent
                  .map(
                    (t) => `
                <label style="display:flex; align-items:center; gap:8px; font-size:0.88rem; cursor:pointer;">
                  <input type="checkbox" data-dash-task="${t.id}" ${t.done ? 'checked' : ''} />
                  <span style="${t.done ? 'text-decoration:line-through; color:var(--text-muted);' : ''}">
                    ${escapeHtml(t.title)}
                  </span>
                </label>
              `
                  )
                  .join('')
          }
        </div>
      </div>
    </div>
  `;
}

function renderDashGoalsCard(goals) {
  return `
    <div class="card" style="grid-column: 1 / -1;">
      <div class="card-header">
        <div class="card-title"><i data-lucide="sparkles"></i> Metas Pessoais</div>
        <button class="btn btn-soft btn-sm" id="addGoalBtn"><i data-lucide="plus"></i> Nova meta</button>
      </div>
      ${
        goals.length === 0
          ? `<div class="empty-state"><p>Adicione uma meta pessoal para acompanhar seu progresso!</p></div>`
          : `
          <div class="grid-3">
            ${goals
              .map((g) => {
                const pct = Math.min(100, Math.round((g.current / Math.max(1, g.target)) * 100));
                return `
                  <div style="padding:14px; border-radius:var(--radius-md); background:var(--bg-surface-2); border:1px solid var(--border-soft);">
                    <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:8px;">
                      <strong style="font-size:0.92rem;">${escapeHtml(g.title)}</strong>
                      <button class="icon-btn sm" data-del-goal="${g.id}" title="Excluir meta"><i data-lucide="trash-2"></i></button>
                    </div>
                    <div class="progress-track" style="margin-bottom:8px;">
                      <div class="progress-fill" style="width:${pct}%"></div>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.82rem; color:var(--text-secondary);">
                      <span>${g.current} / ${g.target} (${pct}%)</span>
                      <div style="display:flex; gap:4px;">
                        <button class="icon-btn sm" data-goal-step="${g.id}:-1">-</button>
                        <button class="icon-btn sm" data-goal-step="${g.id}:1">+</button>
                      </div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        `
      }
    </div>
  `;
}

function bindDashboardEvents(container, pendingCount, doneCount) {
  // Chart.js
  const canvas = document.getElementById('dashTasksChart');
  if (canvas && window.Chart) {
    if (dashChartInstance) dashChartInstance.destroy();
    dashChartInstance = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Concluídas', 'Pendentes'],
        datasets: [
          {
            data: [doneCount, pendingCount || (doneCount === 0 ? 1 : 0)],
            backgroundColor: ['#c084fc', '#fde8f3'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        cutout: '68%',
        plugins: { legend: { display: false } },
      },
    });
  }

  container.querySelector('#newQuoteBtn')?.addEventListener('click', () => {
    dashQuoteIdx = (dashQuoteIdx + 1) % QUOTES.length;
    const el = document.getElementById('dashQuoteText');
    if (el) el.textContent = QUOTES[dashQuoteIdx];
  });

  container.querySelector('#calPrevBtn')?.addEventListener('click', () => {
    dashCalDate = new Date(dashCalDate.getFullYear(), dashCalDate.getMonth() - 1, 1);
    renderDashboard(container);
  });

  container.querySelector('#calNextBtn')?.addEventListener('click', () => {
    dashCalDate = new Date(dashCalDate.getFullYear(), dashCalDate.getMonth() + 1, 1);
    renderDashboard(container);
  });

  container.querySelectorAll('[data-cal-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dashSelectedISO = btn.dataset.calDay;
      renderDashboard(container);
    });
  });

  container.querySelectorAll('[data-dash-task]').forEach((chk) => {
    chk.addEventListener('change', () => {
      const task = Store.data.tasks.find((t) => t.id === chk.dataset.dashTask);
      if (task) {
        task.done = chk.checked;
        Store.save();
        renderDashboard(container);
      }
    });
  });

  container.querySelectorAll('[data-goal-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [id, delta] = btn.dataset.goalStep.split(':');
      const goal = Store.data.goals.find((g) => g.id === id);
      if (goal) {
        goal.current = Math.max(0, Math.min(goal.target, goal.current + Number(delta)));
        Store.save();
        renderDashboard(container);
      }
    });
  });

  container.querySelectorAll('[data-del-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.data.goals = Store.data.goals.filter((g) => g.id !== btn.dataset.delGoal);
      Store.save();
      renderDashboard(container);
    });
  });

  container.querySelector('#addGoalBtn')?.addEventListener('click', () => {
    openModal(
      'Nova Meta Pessoal',
      `
      <form id="goalForm">
        <div class="form-group">
          <label class="form-label">Título da meta</label>
          <input class="input" name="title" required placeholder="Ex: Ler 10 páginas por dia" />
        </div>
        <div class="form-group">
          <label class="form-label">Objetivo numérico</label>
          <input class="input" type="number" name="target" min="1" value="10" required />
        </div>
        <button class="btn btn-primary" type="submit" style="width:100%;">Salvar Meta</button>
      </form>
    `
    );
    document.getElementById('goalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      Store.data.goals.push({
        id: uid(),
        title: fd.get('title').trim(),
        current: 0,
        target: Math.max(1, Number(fd.get('target'))),
      });
      Store.save();
      closeModal();
      showToast('Meta adicionada!', 'success');
      renderDashboard(container);
    });
  });
}
