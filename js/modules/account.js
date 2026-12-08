/* ==========================================================================
   DreamSpace — Minha Conta (Account & Security)
   ========================================================================== */

async function renderAccount(container) {
  const user = SupabaseService.currentUser;
  const p = Store.data.profile;

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h2>Minha Conta</h2>
        <p class="section-subtitle">Gerencie seu perfil, segurança, privacidade e backup na nuvem.</p>
      </div>
      <button class="btn btn-danger btn-sm" id="signOutBtn">
        <i data-lucide="log-out"></i> Sair da conta
      </button>
    </div>

    <div class="grid-2">
      <!-- Dados do Perfil -->
      <div class="card">
        <div class="card-header"><div class="card-title"><i data-lucide="user"></i> Perfil da Conta</div></div>
        <div style="display:flex; align-items:center; gap:14px; margin-bottom:14px;">
          <img src="${p.avatar}" alt="Avatar" style="width:64px; height:64px; border-radius:50%; object-fit:cover; border:2px solid var(--accent);" />
          <label class="btn btn-soft btn-sm" style="cursor:pointer;">
            <i data-lucide="upload"></i> Alterar foto privada
            <input type="file" id="accAvatarInput" accept="image/*" hidden />
          </label>
        </div>
        <form id="accProfileForm">
          <div class="form-group">
            <label class="form-label">Nome completo</label>
            <input class="input" name="fullName" value="${escapeHtml(p.name)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Nome de usuário</label>
            <input class="input" name="username" value="${escapeHtml(user?.user_metadata?.username || '')}" placeholder="ex: luna.dreams" />
          </div>
          <button class="btn btn-primary btn-sm" type="submit">Salvar perfil</button>
        </form>
      </div>

      <!-- E-mail & Senha -->
      <div class="card">
        <div class="card-header"><div class="card-title"><i data-lucide="shield"></i> Acesso & Segurança</div></div>
        <form id="accEmailForm" style="margin-bottom:16px;">
          <div class="form-group">
            <label class="form-label">E-mail atual</label>
            <input class="input" type="email" name="email" value="${escapeHtml(user?.email || '')}" required />
          </div>
          <button class="btn btn-soft btn-sm" type="submit">Atualizar e-mail</button>
        </form>
        <form id="accPwdForm">
          <div class="form-group">
            <label class="form-label">Nova senha (mín. 6 caracteres)</label>
            <div style="position:relative;">
              <input class="input" type="password" name="password" id="accNewPwd" minlength="6" required placeholder="••••••••" style="padding-right:42px;" />
              <button type="button" class="icon-btn sm" id="toggleAccPwdBtn" style="position:absolute; right:6px; top:50%; transform:translateY(-50%);" aria-label="Mostrar senha">
                <i data-lucide="eye"></i>
              </button>
            </div>
          </div>
          <button class="btn btn-soft btn-sm" type="submit">Alterar senha</button>
        </form>
      </div>

      <!-- Privacidade, Sessões e 2FA -->
      <div class="card">
        <div class="card-header"><div class="card-title"><i data-lucide="lock"></i> Privacidade & Sessão</div></div>
        <p style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:10px;">
          Todos os seus dados (diário, fotos, tarefas e murais) são protegidos por <strong>Row Level Security (RLS)</strong> e visíveis apenas para você.
        </p>
        <div style="font-size:0.84rem; color:var(--text-muted); margin-bottom:14px;">
          Sessão ativa: <strong>${escapeHtml(user?.email || '')}</strong>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-soft btn-sm" id="accMfaBtn"><i data-lucide="smartphone"></i> Configurar 2FA</button>
          <button class="btn btn-soft btn-sm" id="accSignOutOthersBtn">Encerrar outras sessões</button>
        </div>
      </div>

      <!-- Backup & Exclusão de Conta -->
      <div class="card">
        <div class="card-header"><div class="card-title"><i data-lucide="database"></i> Seus Dados</div></div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:18px;">
          <button class="btn btn-primary btn-sm" id="accExportBtn"><i data-lucide="download"></i> Exportar meus dados</button>
          <label class="btn btn-soft btn-sm" style="cursor:pointer;">
            <i data-lucide="upload"></i> Importar backup
            <input type="file" id="accImportInput" accept="application/json" hidden />
          </label>
        </div>
        <div style="padding-top:12px; border-top:1px solid var(--border-soft);">
          <p style="font-size:0.82rem; color:var(--text-secondary); margin-bottom:8px;">
            Excluir sua conta remove permanentemente seu perfil, dados e arquivos privados.
          </p>
          <button class="btn btn-danger btn-sm" id="accDeleteBtn"><i data-lucide="trash-2"></i> Excluir minha conta</button>
        </div>
      </div>
    </div>
  `;

  if (window.lucide) lucide.createIcons({ nodes: [container] });

  container.querySelector('#signOutBtn').addEventListener('click', () => signOutUser());

  container.querySelector('#accAvatarInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const path = await SupabaseService.uploadPrivateImage(file, 'avatars');
      const signed = await SupabaseService.getSignedUrl(path);
      Store.data.profile.avatar = signed || (await fileToDataUrl(file));
      Store.save();
      syncProfileUI();
      renderAccount(container);
      showToast('Foto de perfil atualizada na nuvem!', 'success');
    } catch {
      showToast('Erro ao enviar foto.', 'danger');
    }
  });

  container.querySelector('#accProfileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fullName = fd.get('fullName').trim();
    const username = fd.get('username').trim();
    Store.data.profile.name = fullName;
    Store.save();
    await SupabaseService.client.auth.updateUser({ data: { full_name: fullName, username } });
    await SupabaseService.client.from('profiles').update({ full_name: fullName, username }).eq('id', user.id);
    syncProfileUI();
    showToast('Perfil atualizado!', 'success');
  });

  container.querySelector('#accEmailForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = new FormData(e.target).get('email').trim();
    const { error } = await SupabaseService.client.auth.updateUser({ email });
    if (error) return showToast(error.message, 'danger');
    showToast('Confirme o novo e-mail na sua caixa de entrada.', 'info');
  });

  container.querySelector('#toggleAccPwdBtn')?.addEventListener('click', () => {
    const inp = container.querySelector('#accNewPwd');
    const btn = container.querySelector('#toggleAccPwdBtn');
    if (!inp || !btn) return;
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    btn.innerHTML = `<i data-lucide="${show ? 'eye-off' : 'eye'}"></i>`;
    if (window.lucide) lucide.createIcons({ nodes: [btn] });
  });

  container.querySelector('#accPwdForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = new FormData(e.target).get('password');
    const { error } = await SupabaseService.client.auth.updateUser({ password });
    if (error) return showToast(error.message, 'danger');
    e.target.reset();
    showToast('Senha alterada com sucesso!', 'success');
  });

  container.querySelector('#accMfaBtn').addEventListener('click', () => {
    showToast('A autenticação em dois fatores (2FA) pode ser ativada nas configurações do provedor Supabase.', 'info');
  });

  container.querySelector('#accSignOutOthersBtn').addEventListener('click', async () => {
    await SupabaseService.client.auth.signOut({ scope: 'others' });
    showToast('Outras sessões encerradas!', 'success');
  });

  container.querySelector('#accExportBtn').addEventListener('click', () => {
    Store.exportJSON();
    showToast('Backup exportado!', 'success');
  });

  container.querySelector('#accImportInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await Store.importJSON(file);
      await Store.pushToCloud();
      showToast('Backup importado e sincronizado!', 'success');
    } catch {
      showToast('Arquivo inválido.', 'danger');
    }
  });

  container.querySelector('#accDeleteBtn').addEventListener('click', async () => {
    if (!confirm('Tem certeza absoluta? Esta ação é irreversível e apagará todos os seus dados.')) return;
    try {
      const { data: sess } = await SupabaseService.client.auth.getSession();
      const token = sess?.session?.access_token;
      const res = await fetch('/api/delete-account', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Falha ao excluir conta');
      await signOutUser();
      showToast('Conta excluída com segurança.', 'info');
    } catch {
      showToast('Não foi possível excluir a conta. Verifique a função de backend no Netlify.', 'danger');
    }
  });
}
