/* ==========================================================================
   DreamSpace — Espaço Criativo
   ========================================================================== */

let activeCreativeTool = 'free';

function renderCreativeTab(target) {
  const tools = [
    { id: 'free', label: '🎨 Desenho Livre' },
    { id: 'coloring', label: '🖍️ Livro de Colorir' },
    { id: 'pixel', label: '👾 Pixel Art' },
    { id: 'avatar', label: '😊 Criador de Avatares' },
    { id: 'character', label: '🧚 Personagens' },
    { id: 'card', label: '💌 Cartões' },
    { id: 'sticker', label: '🏷️ Adesivos' },
  ];

  target.innerHTML = `
    <div class="tabs" style="margin-bottom:16px;">
      ${tools.map((t) => `<button class="tab-btn ${activeCreativeTool === t.id ? 'active' : ''}" data-ctool="${t.id}">${t.label}</button>`).join('')}
    </div>
    <div id="creativeStage"></div>
  `;

  target.querySelectorAll('[data-ctool]').forEach((b) => {
    b.addEventListener('click', () => {
      activeCreativeTool = b.dataset.ctool;
      renderCreativeTab(target);
    });
  });

  const stage = target.querySelector('#creativeStage');
  if (activeCreativeTool === 'free') renderDrawingSpace(stage);
  else if (activeCreativeTool === 'coloring') renderColoringBook(stage);
  else if (activeCreativeTool === 'pixel') renderPixelArt(stage);
  else if (activeCreativeTool === 'avatar') renderAvatarMaker(stage);
  else if (activeCreativeTool === 'character') renderCharacterMaker(stage);
  else if (activeCreativeTool === 'card') renderCardMaker(stage);
  else if (activeCreativeTool === 'sticker') renderStickerMaker(stage);
}

function renderColoringBook(stage) {
  let color = '#f8b4d9';
  stage.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title">🖍️ Livro de Colorir Digital</div>
        <div style="display:flex; gap:6px; align-items:center;">
          <input type="color" id="colPicker" value="${color}" />
          <button class="btn btn-soft btn-sm" id="colReset">Limpar cores</button>
        </div>
      </div>
      <p style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:12px;">Escolha uma cor e clique nas áreas da flor mágica para colorir:</p>
      <svg id="coloringSvg" viewBox="0 0 200 200" style="max-width:280px; display:block; margin:0 auto; cursor:pointer;">
        <circle cx="100" cy="55" r="28" fill="#fff" stroke="#3b3146" stroke-width="3" class="col-part"/>
        <circle cx="145" cy="100" r="28" fill="#fff" stroke="#3b3146" stroke-width="3" class="col-part"/>
        <circle cx="100" cy="145" r="28" fill="#fff" stroke="#3b3146" stroke-width="3" class="col-part"/>
        <circle cx="55" cy="100" r="28" fill="#fff" stroke="#3b3146" stroke-width="3" class="col-part"/>
        <circle cx="100" cy="100" r="26" fill="#fff" stroke="#3b3146" stroke-width="3" class="col-part"/>
      </svg>
    </div>
  `;
  stage.querySelector('#colPicker').addEventListener('input', (e) => { color = e.target.value; });
  stage.querySelectorAll('.col-part').forEach((el) => el.addEventListener('click', () => el.setAttribute('fill', color)));
  stage.querySelector('#colReset').addEventListener('click', () => {
    stage.querySelectorAll('.col-part').forEach((el) => el.setAttribute('fill', '#ffffff'));
  });
}

function renderPixelArt(stage) {
  let color = '#c084fc';
  stage.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title">👾 Criador de Pixel Art (12x12)</div>
        <div style="display:flex; gap:8px; align-items:center;">
          <input type="color" id="pxColor" value="${color}" />
          <button class="btn btn-soft btn-sm" id="pxClear">Limpar</button>
        </div>
      </div>
      <div id="pxGrid" style="display:grid; grid-template-columns:repeat(12, 24px); gap:2px; justify-content:center; margin-top:10px;">
        ${Array(144).fill(0).map(() => `<div class="px-cell" style="width:24px; height:24px; background:#fff; border:1px solid var(--border-soft); cursor:pointer;"></div>`).join('')}
      </div>
    </div>
  `;
  stage.querySelector('#pxColor').addEventListener('input', (e) => { color = e.target.value; });
  stage.querySelectorAll('.px-cell').forEach((c) => c.addEventListener('click', () => { c.style.background = color; }));
  stage.querySelector('#pxClear').addEventListener('click', () => {
    stage.querySelectorAll('.px-cell').forEach((c) => { c.style.background = '#fff'; });
  });
}

function renderAvatarMaker(stage) {
  let bg = '#fde8f3', hair = '👩🏻', acc = '🌸';
  function draw() {
    stage.innerHTML = `
      <div class="card" style="max-width:480px;">
        <div class="card-header"><div class="card-title">😊 Criador de Avatares</div></div>
        <div style="width:130px; height:130px; border-radius:50%; background:${bg}; display:grid; place-items:center; font-size:3.5rem; margin:0 auto 16px; position:relative; border:3px solid var(--accent);">
          <span>${hair}</span>
          <span style="position:absolute; top:-4px; right:4px; font-size:1.8rem;">${acc}</span>
        </div>
        <div class="form-group">
          <label class="form-label">Fundo</label>
          <div style="display:flex; gap:6px;">
            ${['#fde8f3','#f1ecff','#e9f5ff','#fff9f2'].map((c) => `<button class="btn btn-soft btn-sm" data-av-bg="${c}" style="background:${c}; width:32px; height:32px;"></button>`).join('')}
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Estilo</label>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${['👩🏻','👩🏽','👩🏾','🧑🏻','🧑🏽','👧🏻'].map((h) => `<button class="btn btn-soft btn-sm" data-av-h="${h}">${h}</button>`).join('')}
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Acessório</label>
          <div style="display:flex; gap:6px;">
            ${['🌸','✨','👑','🎧','🎀'].map((a) => `<button class="btn btn-soft btn-sm" data-av-a="${a}">${a}</button>`).join('')}
          </div>
        </div>
      </div>
    `;
    stage.querySelectorAll('[data-av-bg]').forEach((b) => b.addEventListener('click', () => { bg = b.dataset.avBg; draw(); }));
    stage.querySelectorAll('[data-av-h]').forEach((b) => b.addEventListener('click', () => { hair = b.dataset.avH; draw(); }));
    stage.querySelectorAll('[data-av-a]').forEach((b) => b.addEventListener('click', () => { acc = b.dataset.avA; draw(); }));
  }
  draw();
}

function renderCharacterMaker(stage) {
  stage.innerHTML = `
    <div class="card" style="max-width:540px;">
      <div class="card-header"><div class="card-title">🧚 Criador de Personagens</div></div>
      <form id="charForm">
        <div class="form-group"><label class="form-label">Nome</label><input class="input" name="name" required placeholder="Ex: Lyra Starlight" /></div>
        <div class="grid-2" style="gap:10px;">
          <div class="form-group"><label class="form-label">Classe / Papel</label><select class="select" name="role"><option>Maga Estelar ✨</option><option>Guardiã da Floresta 🌿</option><option>Viajante do Tempo ⏳</option></select></div>
          <div class="form-group"><label class="form-label">Elemento</label><select class="select" name="elem"><option>Luz 🌸</option><option>Água 💧</option><option>Vento ☁️</option></select></div>
        </div>
        <div class="form-group"><label class="form-label">História curta</label><textarea class="textarea" name="bio" rows="2" placeholder="Conte a origem..."></textarea></div>
        <button class="btn btn-primary btn-sm" type="submit">Gerar Ficha</button>
      </form>
      <div id="charOut" style="margin-top:14px;"></div>
    </div>
  `;
  stage.querySelector('#charForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    stage.querySelector('#charOut').innerHTML = `
      <div style="padding:14px; border-radius:var(--radius-md); background:var(--lilac-soft);">
        <strong>${escapeHtml(fd.get('name'))}</strong> • ${fd.get('role')} • ${fd.get('elem')}
        <p style="font-size:0.86rem; margin-top:4px;">${escapeHtml(fd.get('bio'))}</p>
      </div>
    `;
  });
}

function renderCardMaker(stage) {
  stage.innerHTML = `
    <div class="card" style="max-width:560px;">
      <div class="card-header"><div class="card-title">💌 Criador de Cartões Personalizados</div></div>
      <div class="grid-2" style="gap:10px; margin-bottom:12px;">
        <input class="input" id="cmTitle" value="Com carinho ✨" placeholder="Título" />
        <select class="select" id="cmBg">
          <option value="linear-gradient(135deg,#fde8f3,#f1ecff)">Rosa & Lilás</option>
          <option value="linear-gradient(135deg,#e9f5ff,#fff9f2)">Azul & Creme</option>
        </select>
      </div>
      <textarea class="textarea" id="cmMsg" rows="2">Você ilumina o mundo com sua criatividade! 🌸</textarea>
      <div id="cmPreview" style="margin-top:14px; padding:26px; border-radius:var(--radius-lg); text-align:center; background:linear-gradient(135deg,#fde8f3,#f1ecff); color:#3b3146;">
        <h3 id="cmPrevTitle" style="font-family:var(--font-hand); font-size:1.8rem;">Com carinho ✨</h3>
        <p id="cmPrevMsg" style="margin-top:6px;">Você ilumina o mundo com sua criatividade! 🌸</p>
      </div>
    </div>
  `;
  const update = () => {
    stage.querySelector('#cmPrevTitle').textContent = stage.querySelector('#cmTitle').value;
    stage.querySelector('#cmPrevMsg').textContent = stage.querySelector('#cmMsg').value;
    stage.querySelector('#cmPreview').style.background = stage.querySelector('#cmBg').value;
  };
  stage.querySelector('#cmTitle').addEventListener('input', update);
  stage.querySelector('#cmMsg').addEventListener('input', update);
  stage.querySelector('#cmBg').addEventListener('change', update);
}

function renderStickerMaker(stage) {
  stage.innerHTML = `
    <div class="card" style="max-width:460px;">
      <div class="card-header"><div class="card-title">🏷️ Criador de Adesivos</div></div>
      <div style="display:flex; gap:8px; margin-bottom:14px;">
        <input class="input" id="stEmoji" value="🌸" style="max-width:70px; text-align:center;" />
        <input class="input" id="stText" value="DreamSpace" placeholder="Texto do adesivo" />
      </div>
      <div style="display:inline-flex; align-items:center; gap:8px; padding:10px 20px; border-radius:999px; background:#fff; border:3px solid var(--pink); box-shadow:var(--shadow-md); font-weight:700; color:#3b3146;" id="stPreview">
        <span>🌸</span><span>DreamSpace</span>
      </div>
    </div>
  `;
  const upd = () => {
    stage.querySelector('#stPreview').innerHTML = `<span>${escapeHtml(stage.querySelector('#stEmoji').value)}</span><span>${escapeHtml(stage.querySelector('#stText').value)}</span>`;
  };
  stage.querySelector('#stEmoji').addEventListener('input', upd);
  stage.querySelector('#stText').addEventListener('input', upd);
}
