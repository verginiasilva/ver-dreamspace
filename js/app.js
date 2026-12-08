/* ==========================================================================
   DreamSpace — Main App Router, Auth Guard & Shell Controller
   ========================================================================== */

const ROUTES = {
  dashboard: { title: 'Dashboard', render: renderDashboard },
  diary: { title: 'Diário Pessoal', render: renderDiary },
  visionboard: { title: 'Mural dos Sonhos', render: renderVisionBoard },
  wishlist: { title: 'Lista de Desejos', render: renderWishlist },
  organizer: { title: 'Organizador Pessoal', render: renderOrganizer },
  timecapsule: { title: 'Cápsula do Tempo', render: renderTimeCapsule },
  entertainment: { title: 'Entretenimento', render: renderEntertainment },
  settings: { title: 'Personalização', render: renderSettings },
  account: { title: 'Minha Conta', render: renderAccount },
};

let currentRoute = 'dashboard';

function applyThemeAndPalette() {
  const p = Store.data?.profile || { theme: 'light', palette: 'dreamy', background: 'clouds' };
  const root = document.documentElement;
  root.setAttribute('data-theme', p.theme || 'light');
  root.setAttribute('data-palette', p.palette || 'dreamy');
  root.setAttribute('data-bg', p.background || 'clouds');

  const icon = document.getElementById('themeIcon');
  if (icon) {
    icon.setAttribute('data-lucide', p.theme === 'dark' ? 'sun' : 'moon');
    if (window.lucide) lucide.createIcons({ nodes: [icon.parentElement] });
  }
}

function syncProfileUI() {
  const p = Store.data?.profile || {};
  const avatar = document.getElementById('topbarAvatar');
  const name = document.getElementById('topbarUserName');
  if (avatar) avatar.src = p.avatar || DEFAULT_AVATAR;
  if (name) name.textContent = p.name || 'Sonhadora';
}

function updateClock() {
  const el = document.getElementById('topbarClock');
  if (!el) return;
  const now = new Date();
  const dateStr = now.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  el.textContent = `${dateStr} • ${timeStr}`;
}

function navigate(route) {
  if (!SupabaseService.currentUser) {
    showAuthGate();
    return;
  }
  if (!ROUTES[route]) route = 'dashboard';
  currentRoute = route;

  document.getElementById('topbarTitle').textContent = ROUTES[route].title;
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === route);
  });

  const view = document.getElementById('appView');
  view.innerHTML = '';
  ROUTES[route].render(view);

  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('open');

  if (window.location.hash !== `#${route}`) {
    history.replaceState(null, '', `#${route}`);
  }
}

function showAuthGate() {
  document.querySelector('.app-shell').style.display = 'none';
  let authRoot = document.getElementById('authRoot');
  if (!authRoot) {
    authRoot = document.createElement('div');
    authRoot.id = 'authRoot';
    document.body.appendChild(authRoot);
  }
  authRoot.style.display = 'block';
  renderAuthScreen(authRoot);
}

function showAppShell() {
  const authRoot = document.getElementById('authRoot');
  if (authRoot) {
    authRoot.innerHTML = '';
    authRoot.style.display = 'none';
  }
  document.querySelector('.app-shell').style.display = 'flex';
}

async function signOutUser() {
  if (SupabaseService.client) {
    await SupabaseService.client.auth.signOut();
  }
  SupabaseService.currentUser = null;
  Store.clearMemory();
  const view = document.getElementById('appView');
  if (view) view.innerHTML = '';
  showAuthGate();
}

async function onUserAuthenticated(user) {
  SupabaseService.currentUser = user;
  showAppShell();
  await Store.loadFromCloud(user);
  applyThemeAndPalette();
  syncProfileUI();
  const initialHash = window.location.hash.replace('#', '');
  navigate(ROUTES[initialHash] ? initialHash : 'dashboard');
  promptLocalMigrationIfAvailable(() => navigate(currentRoute));
}

document.addEventListener('DOMContentLoaded', async () => {
  Store.load();
  applyThemeAndPalette();
  updateClock();
  setInterval(updateClock, 15000);

  // Online / Offline listeners
  window.addEventListener('online', () => {
    if (Store._pendingSync) Store.pushToCloud();
    else Store.setSyncStatus('saved');
  });
  window.addEventListener('offline', () => {
    Store.setSyncStatus('offline');
  });

  // Theme toggle
  document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
    Store.data.profile.theme = Store.data.profile.theme === 'dark' ? 'light' : 'dark';
    Store.save();
    applyThemeAndPalette();
    if (currentRoute === 'settings') navigate('settings');
  });

  // Mobile sidebar
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
    sidebar.classList.add('open');
    overlay.classList.add('open');
  });
  document.getElementById('sidebarClose')?.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
  });
  overlay?.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
  });

  // Delegated navigation clicks
  document.addEventListener('click', (e) => {
    const navEl = e.target.closest('[data-nav]');
    if (navEl) {
      e.preventDefault();
      navigate(navEl.dataset.nav);
    }
  });

  // Modal close
  document.getElementById('modalCloseBtn')?.addEventListener('click', closeModal);
  document.getElementById('modalBackdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'modalBackdrop') closeModal();
  });

  if (window.lucide) lucide.createIcons();

  // Initialize Supabase & Auth Gate
  const configured = await SupabaseService.init();
  if (!configured) {
    showAuthGate();
    return;
  }

  const { data: sessionData } = await SupabaseService.client.auth.getSession();
  if (sessionData?.session?.user) {
    await onUserAuthenticated(sessionData.session.user);
  } else {
    showAuthGate();
  }

  SupabaseService.client.auth.onAuthStateChange(async (event, session) => {
    if (event === 'SIGNED_IN' && session?.user && SupabaseService.currentUser?.id !== session.user.id) {
      await onUserAuthenticated(session.user);
    } else if (event === 'SIGNED_OUT') {
      SupabaseService.currentUser = null;
      Store.clearMemory();
      showAuthGate();
    }
  });
});
