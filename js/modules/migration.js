/* ==========================================================================
   DreamSpace — Migração Segura de Dados do LocalStorage para a Nuvem
   ========================================================================== */

function detectLegacyLocalData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function mergeUniqueById(targetArr = [], sourceArr = []) {
  const existingIds = new Set(targetArr.map((i) => i.id));
  const merged = [...targetArr];
  for (const item of sourceArr) {
    if (item && item.id && !existingIds.has(item.id)) {
      merged.push(item);
      existingIds.add(item.id);
    }
  }
  return merged;
}

function promptLocalMigrationIfAvailable(onComplete) {
  const legacy = detectLegacyLocalData();
  if (!legacy) return;

  const counts = {
    diary: legacy.diary?.length || 0,
    tasks: legacy.tasks?.length || 0,
    goals: legacy.goals?.length || 0,
    wishlist: legacy.wishlist?.length || 0,
    visionBoards: legacy.visionBoards?.length || 0,
    capsules: legacy.capsules?.length || 0,
    drawings: legacy.drawings?.length || 0,
  };

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return;

  openModal(
    'Dados Locais Encontrados ✨',
    `
    <p style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:12px;">
      Encontramos dados salvos localmente neste navegador. Deseja importá-los para a sua conta na nuvem?
    </p>
    <div style="padding:12px; border-radius:var(--radius-md); background:var(--bg-surface-2); font-size:0.84rem; margin-bottom:14px;">
      <ul style="padding-left:18px;">
        <li>Diário pessoal: <strong>${counts.diary}</strong></li>
        <li>Tarefas: <strong>${counts.tasks}</strong></li>
        <li>Metas pessoais: <strong>${counts.goals}</strong></li>
        <li>Lista de desejos: <strong>${counts.wishlist}</strong></li>
        <li>Murais dos sonhos: <strong>${counts.visionBoards}</strong></li>
        <li>Cápsulas do tempo: <strong>${counts.capsules}</strong></li>
        <li>Desenhos: <strong>${counts.drawings}</strong></li>
      </ul>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px;">
      <button class="btn btn-soft btn-sm" id="migBackupBtn">1. Exportar backup JSON antes</button>
      <button class="btn btn-primary btn-sm" id="migConfirmBtn">2. Autorizar e importar para minha conta</button>
      <button class="btn btn-sm" id="migSkipBtn" style="color:var(--text-muted);">Ignorar por enquanto</button>
    </div>
  `
  );

  document.getElementById('migBackupBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(legacy, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dreamspace-local-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('migConfirmBtn').addEventListener('click', async () => {
    Store.data.diary = mergeUniqueById(Store.data.diary, legacy.diary);
    Store.data.tasks = mergeUniqueById(Store.data.tasks, legacy.tasks);
    Store.data.goals = mergeUniqueById(Store.data.goals, legacy.goals);
    Store.data.wishlist = mergeUniqueById(Store.data.wishlist, legacy.wishlist);
    Store.data.visionBoards = mergeUniqueById(Store.data.visionBoards, legacy.visionBoards);
    Store.data.capsules = mergeUniqueById(Store.data.capsules, legacy.capsules);
    Store.data.drawings = mergeUniqueById(Store.data.drawings, legacy.drawings);
    await Store.pushToCloud();
    localStorage.removeItem(STORAGE_KEY);
    closeModal();
    showToast('Dados migrados para a nuvem com sucesso! ☁️✨', 'success');
    if (onComplete) onComplete();
  });

  document.getElementById('migSkipBtn').addEventListener('click', () => {
    closeModal();
  });
}
