/* ==========================================================================
   DreamSpace — LocalStorage Store & Shared Utilities
   ========================================================================== */

const STORAGE_KEY = 'dreamspace_data_v1';

const DEFAULT_AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f8b4d9"/>
          <stop offset="100%" stop-color="#c9b6ff"/>
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="50" fill="url(#g)"/>
      <circle cx="50" cy="38" r="16" fill="#fff" opacity="0.9"/>
      <path d="M22 84c4-16 18-24 28-24s24 8 28 24" fill="#fff" opacity="0.9"/>
    </svg>
  `);

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDaysISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatDateBR(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function getDefaultData() {
  return {
    profile: {
      name: 'Sonhadora',
      avatar: DEFAULT_AVATAR,
      theme: 'light',
      palette: 'dreamy',
      background: 'clouds',
      dashboardOrder: ['stats', 'calendar', 'tasks', 'goals'],
      bannerDismissed: false,
    },
    goals: [
      { id: uid(), title: 'Ler 12 livros este ano', current: 5, target: 12 },
      { id: uid(), title: 'Praticar 30 min de meditação/semana', current: 3, target: 4 },
      { id: uid(), title: 'Aprender a fazer aquarela', current: 2, target: 5 },
    ],
    diary: [
      {
        id: uid(),
        date: todayISO(),
        mood: '🌸 Grata',
        title: 'Um novo começo no DreamSpace',
        content:
          'Hoje comecei a organizar meus sonhos, metas e pensamentos neste cantinho digital. Quero registrar os pequenos momentos felizes de cada dia.',
        photo: '',
      },
    ],
    visionBoards: [
      {
        id: uid(),
        name: 'Meus Sonhos 2026',
        background: 'linear-gradient(135deg, #fde8f3 0%, #f1ecff 50%, #e9f5ff 100%)',
        items: [
          {
            id: uid(),
            type: 'quote',
            text: '“Tudo o que você pode imaginar é real.” ✨',
            color: '#fff9f2',
            x: 32,
            y: 32,
            z: 1,
          },
          {
            id: uid(),
            type: 'goal',
            text: 'Viajar para o Japão na primavera 🌸',
            color: '#fde8f3',
            x: 270,
            y: 48,
            z: 2,
          },
          {
            id: uid(),
            type: 'goal',
            text: 'Criar meu ateliê criativo em casa 🎨',
            color: '#e9f5ff',
            x: 140,
            y: 190,
            z: 3,
          },
        ],
      },
    ],
    wishlist: [
      { id: uid(), category: 'lugares', title: 'Kyoto, Japão', notes: 'Ver as cerejeiras em flor', done: false },
      { id: uid(), category: 'filmes', title: 'A Viagem de Chihiro', notes: 'Rever com pipoca e chá', done: true },
      { id: uid(), category: 'livros', title: 'A Biblioteca da Meia-Noite', notes: 'Matt Haig', done: false },
      { id: uid(), category: 'experiencias', title: 'Fazer um piquenique ao pôr do sol', notes: 'Com flores e música calma', done: false },
      { id: uid(), category: 'produtos', title: 'Câmera instantânea pastel', notes: 'Para fotos do diário', done: false },
    ],
    categories: ['Pessoal', 'Estudos', 'Criatividade', 'Saúde'],
    tasks: [
      {
        id: uid(),
        title: 'Organizar mesa de estudos',
        category: 'Pessoal',
        priority: 'alta',
        dueDate: todayISO(),
        done: false,
      },
      {
        id: uid(),
        title: 'Escrever 1 página no diário',
        category: 'Criatividade',
        priority: 'media',
        dueDate: todayISO(),
        done: true,
      },
      {
        id: uid(),
        title: 'Separar referências para o Mural',
        category: 'Criatividade',
        priority: 'baixa',
        dueDate: addDaysISO(2),
        done: false,
      },
    ],
    capsules: [
      {
        id: uid(),
        title: 'Para mim daqui a 1 mês',
        openDate: addDaysISO(30),
        message: 'Espero que você tenha tido dias leves, cuidado de si mesma e comemorado cada pequena vitória! 🌷',
        image: '',
        createdAt: todayISO(),
      },
    ],
    drawings: [],
  };
}

const Store = {
  data: null,
  syncStatus: 'saved', // 'saving' | 'saved' | 'offline' | 'pending' | 'error'
  _syncTimer: null,
  _pendingSync: false,

  setSyncStatus(status) {
    this.syncStatus = status;
    const el = document.getElementById('syncStatusPill');
    if (!el) return;
    const map = {
      saving: { text: 'Salvando...', icon: 'loader-2', cls: 'sync-saving' },
      saved: { text: 'Alterações salvas', icon: 'cloud-check', cls: 'sync-saved' },
      offline: { text: 'Sem conexão', icon: 'wifi-off', cls: 'sync-offline' },
      pending: { text: 'Aguardando sincronização', icon: 'clock', cls: 'sync-pending' },
      error: { text: 'Erro ao salvar', icon: 'alert-triangle', cls: 'sync-error' },
    };
    const info = map[status] || map.saved;
    el.className = `sync-pill ${info.cls}`;
    el.innerHTML = `<i data-lucide="${info.icon}"></i><span>${info.text}</span>`;
    if (window.lucide) lucide.createIcons({ nodes: [el] });
  },

  async loadFromCloud(user) {
    this.setSyncStatus('saving');
    if (!SupabaseService.client || !user) {
      this.data = getDefaultData();
      this.setSyncStatus('offline');
      return this.data;
    }

    try {
      const { data: row, error } = await SupabaseService.client
        .from('dreamspace_data')
        .select('payload')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (row && row.payload && Object.keys(row.payload).length > 0) {
        this.data = { ...getDefaultData(), ...row.payload };
      } else {
        this.data = getDefaultData();
        const metaName = user.user_metadata?.full_name || user.email?.split('@')[0];
        if (metaName) this.data.profile.name = metaName;
        await this.pushToCloud();
      }
      this.setSyncStatus('saved');
    } catch (e) {
      console.error('Erro ao carregar da nuvem:', e);
      this.data = getDefaultData();
      this.setSyncStatus(navigator.onLine ? 'error' : 'offline');
    }
    return this.data;
  },

  async pushToCloud() {
    if (!SupabaseService.client || !SupabaseService.currentUser) return;
    if (!navigator.onLine) {
      this._pendingSync = true;
      this.setSyncStatus('offline');
      return;
    }
    this.setSyncStatus('saving');
    try {
      const { error } = await SupabaseService.client.from('dreamspace_data').upsert(
        {
          user_id: SupabaseService.currentUser.id,
          payload: this.data,
        },
        { onConflict: 'user_id' }
      );
      if (error) throw error;
      this._pendingSync = false;
      this.setSyncStatus('saved');
    } catch (e) {
      console.error('Erro ao sincronizar:', e);
      this._pendingSync = true;
      this.setSyncStatus('error');
    }
  },

  load() {
    this.data = getDefaultData();
    return this.data;
  },

  save() {
    if (!SupabaseService.configured || !SupabaseService.currentUser) return;
    if (!navigator.onLine) {
      this._pendingSync = true;
      this.setSyncStatus('offline');
      return;
    }
    this.setSyncStatus('pending');
    clearTimeout(this._syncTimer);
    this._syncTimer = setTimeout(() => {
      this.pushToCloud();
    }, 600);
  },

  clearMemory() {
    clearTimeout(this._syncTimer);
    this.data = getDefaultData();
  },

  reset() {
    this.data = getDefaultData();
    this.save();
  },

  exportJSON() {
    const blob = new Blob([JSON.stringify(this.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dreamspace-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  importJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed.profile || !Array.isArray(parsed.tasks)) {
            throw new Error('Arquivo inválido');
          }
          this.data = parsed;
          this.save();
          resolve();
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  },
};

/* UI Helpers */
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  const icon = type === 'danger' ? 'alert-circle' : type === 'success' ? 'check-circle-2' : 'sparkles';
  el.innerHTML = `<i data-lucide="${icon}"></i><span>${escapeHtml(message)}</span>`;
  container.appendChild(el);
  if (window.lucide) lucide.createIcons({ nodes: [el] });
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'all 200ms ease';
    setTimeout(() => el.remove(), 220);
  }, 3000);
}

function openModal(title, htmlContent) {
  const backdrop = document.getElementById('modalBackdrop');
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = htmlContent;
  backdrop.classList.add('open');
  backdrop.setAttribute('aria-hidden', 'false');
  if (window.lucide) lucide.createIcons({ nodes: [backdrop] });
}

function closeModal() {
  const backdrop = document.getElementById('modalBackdrop');
  backdrop.classList.remove('open');
  backdrop.setAttribute('aria-hidden', 'true');
  document.getElementById('modalBody').innerHTML = '';
}
