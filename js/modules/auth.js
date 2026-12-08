/* ==========================================================================
   DreamSpace — Authentication Screens (Login, Cadastro, Recuperação, Confirmação)
   ========================================================================== */

let authMode = 'login'; // 'login' | 'register' | 'forgot' | 'confirm_sent'
let authEmailCache = '';

function translateAuthError(msg = '') {
  const m = msg.toLowerCase();
  if (m.includes('invalid login credentials')) return 'E-mail ou senha incorretos.';
  if (m.includes('email not confirmed')) return 'Confirme seu e-mail antes de entrar.';
  if (m.includes('user already registered')) return 'Já existe uma conta cadastrada com este e-mail.';
  if (m.includes('password should be at least')) return 'A senha deve ter pelo menos 6 caracteres.';
  if (m.includes('rate limit')) return 'Muitas tentativas seguidas. Aguarde alguns instantes.';
  return msg || 'Ocorreu um erro. Tente novamente.';
}

function renderAuthScreen(container) {
  const configured = SupabaseService.configured;

  container.innerHTML = `
    <div class="auth-wrapper">
      <div class="auth-card card">
        <div class="auth-brand">
          <div class="brand-icon" style="width:48px; height:48px; margin:0 auto 10px;">
            <i data-lucide="sparkles"></i>
          </div>
          <h1 style="font-size:1.6rem;">DreamSpace</h1>
          <p style="font-size:0.86rem; color:var(--text-secondary);">Seu pequeno universo digital na nuvem ✦</p>
        </div>

        ${
          !configured
            ? `
          <div class="auth-alert" style="background:var(--warning-soft); color:#92400e; margin-bottom:16px;">
            <strong>Configuração pendente:</strong> Configure <code>SUPABASE_URL</code> e <code>SUPABASE_ANON_KEY</code> no Netlify (ou em <code>window.DREAMSPACE_CONFIG</code>) para ativar o login na nuvem.
          </div>
        `
            : ''
        }

        <div id="authErrorBox" class="auth-alert hidden"></div>

        ${authMode === 'login' ? renderLoginForm() : ''}
        ${authMode === 'register' ? renderRegisterForm() : ''}
        ${authMode === 'forgot' ? renderForgotForm() : ''}
        ${authMode === 'confirm_sent' ? renderConfirmSent() : ''}
      </div>
    </div>
  `;

  if (window.lucide) lucide.createIcons({ nodes: [container] });
  bindAuthEvents(container);
}

function renderLoginForm() {
  return `
    <form id="loginForm">
      <div class="form-group">
        <label class="form-label">E-mail</label>
        <input class="input" type="email" name="email" required placeholder="voce@exemplo.com" autocomplete="email" />
      </div>
      <div class="form-group">
        <label class="form-label">Senha</label>
        <div style="position:relative;">
          <input class="input" type="password" name="password" id="loginPwd" required placeholder="••••••••" autocomplete="current-password" style="padding-right:42px;" />
          <button type="button" class="icon-btn sm" data-toggle-pwd="loginPwd" style="position:absolute; right:6px; top:50%; transform:translateY(-50%);" aria-label="Mostrar senha">
            <i data-lucide="eye"></i>
          </button>
        </div>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; font-size:0.84rem;">
        <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
          <input type="checkbox" name="remember" checked /> Lembrar de mim
        </label>
        <button type="button" id="goForgotBtn" style="color:var(--accent-hover); font-weight:600;">Esqueci minha senha</button>
      </div>
      <button class="btn btn-primary" type="submit" id="loginSubmitBtn" style="width:100%; margin-bottom:10px;">
        Entrar
      </button>
      <button type="button" class="btn btn-soft" id="googleLoginBtn" style="width:100%; margin-bottom:14px;">
        <i data-lucide="chrome"></i> Entrar com Google
      </button>
      <p style="text-align:center; font-size:0.86rem; color:var(--text-secondary);">
        Ainda não tem conta? <button type="button" id="goRegisterBtn" style="color:var(--accent-hover); font-weight:700;">Criar minha conta</button>
      </p>
    </form>
  `;
}

function renderRegisterForm() {
  return `
    <form id="registerForm">
      <div class="grid-2" style="gap:10px;">
        <div class="form-group">
          <label class="form-label">Nome completo</label>
          <input class="input" name="fullName" required placeholder="Seu nome" />
        </div>
        <div class="form-group">
          <label class="form-label">Nome de usuário</label>
          <input class="input" name="username" required placeholder="ex: luna.dreams" pattern="[a-zA-Z0-9._-]{3,24}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">E-mail</label>
        <input class="input" type="email" name="email" required placeholder="voce@exemplo.com" />
      </div>
      <div class="grid-2" style="gap:10px;">
        <div class="form-group">
          <label class="form-label">Senha (mín. 6)</label>
          <div style="position:relative;">
            <input class="input" type="password" name="password" id="regPwd" minlength="6" required placeholder="••••••••" style="padding-right:42px;" />
            <button type="button" class="icon-btn sm" data-toggle-pwd="regPwd" style="position:absolute; right:6px; top:50%; transform:translateY(-50%);" aria-label="Mostrar senha">
              <i data-lucide="eye"></i>
            </button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Confirmar senha</label>
          <div style="position:relative;">
            <input class="input" type="password" name="confirmPassword" id="regConfirmPwd" minlength="6" required placeholder="••••••••" style="padding-right:42px;" />
            <button type="button" class="icon-btn sm" data-toggle-pwd="regConfirmPwd" style="position:absolute; right:6px; top:50%; transform:translateY(-50%);" aria-label="Mostrar senha">
              <i data-lucide="eye"></i>
            </button>
          </div>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Foto de perfil (opcional)</label>
        <input class="input" type="file" id="regAvatarInput" accept="image/*" />
      </div>
      <label style="display:flex; align-items:flex-start; gap:8px; font-size:0.82rem; color:var(--text-secondary); margin-bottom:14px; cursor:pointer;">
        <input type="checkbox" name="terms" required style="margin-top:3px;" />
        <span>Aceito os <strong>Termos de Uso</strong> e a <strong>Política de Privacidade</strong> do DreamSpace.</span>
      </label>
      <button class="btn btn-primary" type="submit" id="regSubmitBtn" style="width:100%; margin-bottom:12px;">
        Criar conta
      </button>
      <p style="text-align:center; font-size:0.86rem; color:var(--text-secondary);">
        Já tem uma conta? <button type="button" id="goLoginBtn" style="color:var(--accent-hover); font-weight:700;">Entrar</button>
      </p>
    </form>
  `;
}

function renderForgotForm() {
  return `
    <form id="forgotForm">
      <p style="font-size:0.88rem; color:var(--text-secondary); margin-bottom:14px;">
        Informe seu e-mail para receber um link seguro de redefinição de senha.
      </p>
      <div class="form-group">
        <label class="form-label">E-mail</label>
        <input class="input" type="email" name="email" required placeholder="voce@exemplo.com" />
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%; margin-bottom:12px;">Enviar link de recuperação</button>
      <p style="text-align:center; font-size:0.86rem;">
        <button type="button" id="goLoginBtn" style="color:var(--accent-hover); font-weight:700;">← Voltar ao login</button>
      </p>
    </form>
  `;
}

function renderConfirmSent() {
  return `
    <div style="text-align:center; padding:10px 0;">
      <div style="font-size:2.4rem; margin-bottom:8px;">💌</div>
      <h3 style="margin-bottom:6px;">Confirme seu e-mail</h3>
      <p style="font-size:0.88rem; color:var(--text-secondary); margin-bottom:16px;">
        Enviamos um link de confirmação para <strong>${escapeHtml(authEmailCache)}</strong>. Abra sua caixa de entrada para ativar sua conta.
      </p>
      <button class="btn btn-primary btn-sm" id="goLoginBtn">Voltar para o login</button>
    </div>
  `;
}

function bindAuthEvents(container) {
  const errBox = container.querySelector('#authErrorBox');
  const showErr = (msg) => {
    errBox.textContent = msg;
    errBox.classList.remove('hidden');
  };

  container.querySelectorAll('[data-toggle-pwd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById(btn.dataset.togglePwd);
      if (!inp) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      btn.innerHTML = `<i data-lucide="${show ? 'eye-off' : 'eye'}"></i>`;
      if (window.lucide) lucide.createIcons({ nodes: [btn] });
    });
  });

  container.querySelector('#goRegisterBtn')?.addEventListener('click', () => { authMode = 'register'; renderAuthScreen(container); });
  container.querySelector('#goLoginBtn')?.addEventListener('click', () => { authMode = 'login'; renderAuthScreen(container); });
  container.querySelector('#goForgotBtn')?.addEventListener('click', () => { authMode = 'forgot'; renderAuthScreen(container); });

  container.querySelector('#googleLoginBtn')?.addEventListener('click', async () => {
    if (!SupabaseService.configured) return showErr('Supabase não configurado.');
    const { error } = await SupabaseService.client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) showErr(translateAuthError(error.message));
  });

  container.querySelector('#loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!SupabaseService.configured) return showErr('Supabase não configurado.');
    const btn = container.querySelector('#loginSubmitBtn');
    btn.disabled = true;
    btn.textContent = 'Entrando...';
    const fd = new FormData(e.target);
    const { error } = await SupabaseService.client.auth.signInWithPassword({
      email: fd.get('email').trim(),
      password: fd.get('password'),
    });
    if (error) {
      btn.disabled = false;
      btn.textContent = 'Entrar';
      showErr(translateAuthError(error.message));
    }
  });

  container.querySelector('#registerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!SupabaseService.configured) return showErr('Supabase não configurado.');
    const fd = new FormData(e.target);
    if (fd.get('password') !== fd.get('confirmPassword')) {
      return showErr('As senhas não coincidem.');
    }
    const btn = container.querySelector('#regSubmitBtn');
    btn.disabled = true;
    btn.textContent = 'Criando conta...';

    const email = fd.get('email').trim();
    const { data, error } = await SupabaseService.client.auth.signUp({
      email,
      password: fd.get('password'),
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: fd.get('fullName').trim(),
          username: fd.get('username').trim(),
        },
      },
    });

    if (error) {
      btn.disabled = false;
      btn.textContent = 'Criar conta';
      return showErr(translateAuthError(error.message));
    }

    if (data?.user && !data.session) {
      authEmailCache = email;
      authMode = 'confirm_sent';
      renderAuthScreen(container);
    }
  });

  container.querySelector('#forgotForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!SupabaseService.configured) return showErr('Supabase não configurado.');
    const email = new FormData(e.target).get('email').trim();
    const { error } = await SupabaseService.client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/#account`,
    });
    if (error) return showErr(translateAuthError(error.message));
    showToast('Link de recuperação enviado para seu e-mail! 💌', 'success');
    authMode = 'login';
    renderAuthScreen(container);
  });
}
