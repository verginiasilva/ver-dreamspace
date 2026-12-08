/* ==========================================================================
   DreamSpace — Central de Jogos (21 Jogos)
   ========================================================================== */

let activeGameId = null;

const GAMES_CATALOG = [
  { id: 'memory', title: 'Jogo da Memória', icon: '🧠', desc: 'Encontre todos os pares.' },
  { id: 'tictactoe', title: 'Jogo da Velha', icon: '⭕', desc: 'Desafie a IA no clássico 3x3.' },
  { id: 'hangman', title: 'Jogo da Forca', icon: '🔤', desc: 'Descubra a palavra secreta.' },
  { id: 'sudoku', title: 'Sudoku 4x4', icon: '🔢', desc: 'Complete sem repetir números.' },
  { id: 'puzzle15', title: 'Quebra-Cabeça', icon: '🧩', desc: 'Ordene as peças de 1 a 8.' },
  { id: 'wordsearch', title: 'Caça-Palavras', icon: '🔍', desc: 'Encontre as palavras escondidas.' },
  { id: 'wordle', title: 'Adivinhe a Palavra', icon: '🟩', desc: 'Acerte a palavra de 5 letras.' },
  { id: 'character', title: 'Adivinhe o Personagem', icon: '🎭', desc: 'Descubra pelas dicas.' },
  { id: 'movieemoji', title: 'Filme pelos Emojis', icon: '🎬', desc: 'Decifre o filme pelos emojis.' },
  { id: 'flag', title: 'Adivinhe a Bandeira', icon: '🏳️', desc: 'Identifique o país.' },
  { id: 'rps', title: 'Pedra, Papel e Tesoura', icon: '✊', desc: 'Melhor de várias rodadas.' },
  { id: 'snake', title: 'Jogo da Cobrinha', icon: '🐍', desc: 'Colete estrelas sem bater.' },
  { id: 'g2048', title: 'Jogo 2048', icon: '✨', desc: 'Combine os números iguais.' },
  { id: 'trivia', title: 'Perguntas e Respostas', icon: '❓', desc: 'Teste seus conhecimentos.' },
  { id: 'mystery', title: 'Investigação e Mistério', icon: '🕵️', desc: 'Resolva o caso da mansão.' },
  { id: 'lifesim', title: 'Simulador de Vida', icon: '🌱', desc: 'Gerencie energia, estudo e lazer.' },
  { id: 'choices', title: 'Escolhas e Consequências', icon: '📖', desc: 'Aventura interativa.' },
  { id: 'cafe', title: 'Jogo de Cafeteria', icon: '☕', desc: 'Atenda os pedidos dos clientes.' },
  { id: 'pet', title: 'Pet Virtual', icon: '🐱', desc: 'Cuide do seu gatinho virtual.' },
  { id: 'decor', title: 'Decoração de Ambientes', icon: '🛋️', desc: 'Monte seu quarto dos sonhos.' },
  { id: 'garden', title: 'Jardinagem Virtual', icon: '🌷', desc: 'Plante, regue e colha flores.' },
];

function renderGamesTab(target) {
  if (!activeGameId) {
    target.innerHTML = `
      <div class="grid-3">
        ${GAMES_CATALOG.map(
          (g) => `
          <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
            <div>
              <div style="font-size:1.8rem; margin-bottom:6px;">${g.icon}</div>
              <h3 style="font-size:1.05rem; margin-bottom:4px;">${g.title}</h3>
              <p style="font-size:0.84rem; color:var(--text-secondary);">${g.desc}</p>
            </div>
            <button class="btn btn-primary btn-sm" data-open-game="${g.id}">Jogar</button>
          </div>
        `
        ).join('')}
      </div>
    `;
    target.querySelectorAll('[data-open-game]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeGameId = btn.dataset.openGame;
        renderGamesTab(target);
      });
    });
    return;
  }

  const meta = GAMES_CATALOG.find((g) => g.id === activeGameId);
  target.innerHTML = `
    <div class="card">
      <div class="card-header" style="flex-wrap:wrap;">
        <div class="card-title">${meta.icon} ${meta.title}</div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-soft btn-sm" id="gameRestartBtn">Reiniciar</button>
          <button class="btn btn-soft btn-sm" id="gameBackBtn">← Voltar ao menu</button>
        </div>
      </div>
      <p style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:16px;">${meta.desc}</p>
      <div id="gameStage"></div>
    </div>
  `;

  target.querySelector('#gameBackBtn').addEventListener('click', () => {
    activeGameId = null;
    renderGamesTab(target);
  });
  target.querySelector('#gameRestartBtn').addEventListener('click', () => renderGamesTab(target));

  const stage = target.querySelector('#gameStage');
  launchGame(activeGameId, stage);
}

function launchGame(id, stage) {
  if (id === 'memory') return renderMemoryGame(stage);
  if (id === 'tictactoe') return gameTicTacToe(stage);
  if (id === 'hangman') return gameHangman(stage);
  if (id === 'sudoku') return gameSudoku(stage);
  if (id === 'puzzle15') return gamePuzzle8(stage);
  if (id === 'wordsearch') return gameWordSearch(stage);
  if (id === 'wordle') return gameWordle(stage);
  if (id === 'character') return gameGuessList(stage, 'Personagem', [
    { clue: 'É uma elfa maga que viveu mais de mil anos e ama grimórios.', answer: 'Frieren' },
    { clue: 'Garoto bruxo com cicatriz de raio na testa.', answer: 'Harry Potter' },
    { clue: 'Detetive famoso da Rua Baker, 221B.', answer: 'Sherlock Holmes' },
  ]);
  if (id === 'movieemoji') return gameGuessList(stage, 'Filme', [
    { clue: '🎈🏠👴👦', answer: 'Up: Altas Aventuras' },
    { clue: '🦁👑🌅', answer: 'O Rei Leão' },
    { clue: '❄️👸⛄', answer: 'Frozen' },
    { clue: '🚢🧊💔', answer: 'Titanic' },
  ]);
  if (id === 'flag') return gameGuessList(stage, 'País', [
    { clue: '🇧🇷', answer: 'Brasil' },
    { clue: '🇯🇵', answer: 'Japão' },
    { clue: '🇫🇷', answer: 'França' },
    { clue: '🇮🇹', answer: 'Itália' },
    { clue: '🇰🇷', answer: 'Coreia do Sul' },
  ]);
  if (id === 'rps') return gameRPS(stage);
  if (id === 'snake') return gameSnake(stage);
  if (id === 'g2048') return game2048(stage);
  if (id === 'trivia') return gameTrivia(stage);
  if (id === 'mystery') return gameMystery(stage);
  if (id === 'lifesim') return gameLifeSim(stage);
  if (id === 'choices') return gameChoices(stage);
  if (id === 'cafe') return gameCafe(stage);
  if (id === 'pet') return gamePet(stage);
  if (id === 'decor') return gameDecor(stage);
  if (id === 'garden') return gameGarden(stage);
}

function gameTicTacToe(stage) {
  let board = Array(9).fill('');
  let over = false;
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const check = (b) => {
    for (const [a,c,d] of wins) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    return b.includes('') ? null : 'Empate';
  };
  function draw(msg = 'Sua vez (X)') {
    stage.innerHTML = `
      <p style="margin-bottom:10px; font-weight:600;">${msg}</p>
      <div style="display:grid; grid-template-columns:repeat(3,76px); gap:8px;">
        ${board.map((v, i) => `<button class="memory-card" data-ttt="${i}" style="font-size:1.5rem; font-weight:700;">${v}</button>`).join('')}
      </div>
    `;
    stage.querySelectorAll('[data-ttt]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.ttt);
        if (over || board[i]) return;
        board[i] = 'X';
        let res = check(board);
        if (!res) {
          const empty = board.map((v, idx) => (v === '' ? idx : -1)).filter((x) => x >= 0);
          if (empty.length) board[empty[Math.floor(Math.random() * empty.length)]] = 'O';
          res = check(board);
        }
        if (res) {
          over = true;
          draw(res === 'Empate' ? 'Deu empate!' : `Vencedor: ${res}!`);
        } else draw();
      });
    });
  }
  draw();
}

function gameHangman(stage) {
  const words = ['SONHO', 'ESTRELA', 'LAVANDA', 'CADERNO', 'UNIVERSO', 'FLORESTA'];
  const word = words[Math.floor(Math.random() * words.length)];
  const guessed = new Set();
  let errors = 0;
  function draw() {
    const masked = word.split('').map((l) => (guessed.has(l) ? l : '_')).join(' ');
    const won = !masked.includes('_');
    const lost = errors >= 6;
    stage.innerHTML = `
      <p style="font-size:1.6rem; letter-spacing:6px; font-weight:700; margin-bottom:10px;">${masked}</p>
      <p style="margin-bottom:12px; color:var(--text-secondary);">Erros: ${errors} / 6</p>
      ${won ? '<p class="badge badge-green">Você venceu! 🎉</p>' : lost ? `<p class="badge badge-danger">Fim de jogo! Palavra: ${word}</p>` : `
        <div style="display:flex; flex-wrap:wrap; gap:6px; max-width:420px;">
          ${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l) => `<button class="btn btn-soft btn-sm" data-hl="${l}" ${guessed.has(l) ? 'disabled' : ''}>${l}</button>`).join('')}
        </div>
      `}
    `;
    stage.querySelectorAll('[data-hl]').forEach((b) => {
      b.addEventListener('click', () => {
        const l = b.dataset.hl;
        guessed.add(l);
        if (!word.includes(l)) errors++;
        draw();
      });
    });
  }
  draw();
}

function gameSudoku(stage) {
  const sol = [1,2,3,4, 3,4,1,2, 2,1,4,3, 4,3,2,1];
  const mask = [1,0,3,0, 0,4,0,2, 2,0,4,0, 0,3,0,1];
  stage.innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(4,54px); gap:6px; margin-bottom:12px;">
      ${mask.map((v, i) => v ? `<div class="memory-card" style="font-size:1.1rem; font-weight:700;">${v}</div>` : `<input class="input" data-sud="${i}" maxlength="1" style="text-align:center; padding:8px;" />`).join('')}
    </div>
    <button class="btn btn-primary btn-sm" id="checkSudBtn">Verificar</button>
    <span id="sudOut" style="margin-left:10px; font-weight:600;"></span>
  `;
  stage.querySelector('#checkSudBtn').addEventListener('click', () => {
    let ok = true;
    stage.querySelectorAll('[data-sud]').forEach((inp) => {
      if (Number(inp.value) !== sol[Number(inp.dataset.sud)]) ok = false;
    });
    stage.querySelector('#sudOut').textContent = ok ? 'Perfeito! 🎉' : 'Ainda há números incorretos.';
  });
}

function gamePuzzle8(stage) {
  let tiles = [1,2,3,4,5,6,7,8,0].sort(() => Math.random() - 0.5);
  function draw() {
    const solved = tiles.slice(0,8).every((v, i) => v === i + 1);
    stage.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(3,68px); gap:6px; margin-bottom:10px;">
        ${tiles.map((v, i) => `<button class="memory-card" data-p8="${i}" style="font-size:1.2rem; font-weight:700; opacity:${v === 0 ? '0.2' : '1'};">${v || ''}</button>`).join('')}
      </div>
      ${solved ? '<span class="badge badge-green">Quebra-cabeça resolvido! 🎉</span>' : ''}
    `;
    stage.querySelectorAll('[data-p8]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.p8);
        const z = tiles.indexOf(0);
        const adj = [z - 1, z + 1, z - 3, z + 3];
        if (adj.includes(i)) {
          [tiles[i], tiles[z]] = [tiles[z], tiles[i]];
          draw();
        }
      });
    });
  }
  draw();
}

function gameWordSearch(stage) {
  const words = ['LUA', 'FLOR', 'SOL', 'PAZ'];
  const found = new Set();
  const grid = [
    'L','U','A','X','P',
    'F','L','O','R','A',
    'S','O','L','M','Z',
    'K','T','Y','W','Q',
  ];
  function draw() {
    stage.innerHTML = `
      <p style="margin-bottom:8px;">Encontre: ${words.map((w) => `<span class="badge ${found.has(w) ? 'badge-green' : ''}">${w}</span>`).join(' ')}</p>
      <div style="display:grid; grid-template-columns:repeat(5,42px); gap:4px; margin-bottom:10px;">
        ${grid.map((c) => `<div class="memory-card" style="font-size:1rem; font-weight:700;">${c}</div>`).join('')}
      </div>
      <div style="display:flex; gap:8px;">
        <input class="input" id="wsInput" placeholder="Digite a palavra encontrada" style="max-width:220px;" />
        <button class="btn btn-primary btn-sm" id="wsBtn">Marcar</button>
      </div>
    `;
    stage.querySelector('#wsBtn').addEventListener('click', () => {
      const val = stage.querySelector('#wsInput').value.trim().toUpperCase();
      if (words.includes(val)) {
        found.add(val);
        draw();
      } else showToast('Palavra não está na lista!', 'danger');
    });
  }
  draw();
}

function gameWordle(stage) {
  const words = ['SONHO', 'NUVEM', 'FLORES'.slice(0,5), 'CALMA', 'LIVRO'];
  const secret = words[Math.floor(Math.random() * words.length)];
  const tries = [];
  function draw() {
    stage.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:6px; margin-bottom:12px;">
        ${tries.map((t) => `
          <div style="display:flex; gap:6px;">
            ${t.split('').map((c, i) => {
              const bg = c === secret[i] ? 'var(--success-soft)' : secret.includes(c) ? 'var(--warning-soft)' : 'var(--bg-surface-2)';
              return `<span class="memory-card" style="width:42px; height:42px; font-size:1rem; font-weight:700; background:${bg};">${c}</span>`;
            }).join('')}
          </div>
        `).join('')}
      </div>
      <div style="display:flex; gap:8px;">
        <input class="input" id="w5Input" maxlength="5" placeholder="5 letras" style="max-width:160px; text-transform:uppercase;" />
        <button class="btn btn-primary btn-sm" id="w5Btn">Enviar</button>
      </div>
    `;
    stage.querySelector('#w5Btn').addEventListener('click', () => {
      const v = stage.querySelector('#w5Input').value.trim().toUpperCase();
      if (v.length !== 5) return showToast('Digite 5 letras!', 'danger');
      tries.push(v);
      if (v === secret) showToast('Acertou! 🎉', 'success');
      draw();
    });
  }
  draw();
}

function gameGuessList(stage, label, items) {
  let idx = 0;
  let score = 0;
  function draw() {
    if (idx >= items.length) {
      stage.innerHTML = `<p class="badge badge-green">Fim! Pontuação: ${score} / ${items.length}</p>`;
      return;
    }
    const cur = items[idx];
    stage.innerHTML = `
      <p style="margin-bottom:8px;">Pontuação: <strong>${score}</strong></p>
      <div style="padding:16px; border-radius:var(--radius-md); background:var(--bg-surface-2); margin-bottom:12px; font-size:1.1rem;">${cur.clue}</div>
      <div style="display:flex; gap:8px;">
        <input class="input" id="glInput" placeholder="Qual é o ${label.toLowerCase()}?" style="max-width:260px;" />
        <button class="btn btn-primary btn-sm" id="glBtn">Responder</button>
      </div>
    `;
    stage.querySelector('#glBtn').addEventListener('click', () => {
      const ans = stage.querySelector('#glInput').value.trim().toLowerCase();
      if (ans && cur.answer.toLowerCase().includes(ans)) {
        score++;
        showToast('Acertou! ✨', 'success');
      } else {
        showToast(`Era: ${cur.answer}`, 'info');
      }
      idx++;
      draw();
    });
  }
  draw();
}

function gameRPS(stage) {
  let score = 0;
  const opts = ['Pedra', 'Papel', 'Tesoura'];
  stage.innerHTML = `
    <p id="rpsScore" style="margin-bottom:10px; font-weight:600;">Vitórias: 0</p>
    <div style="display:flex; gap:8px; margin-bottom:12px;">
      ${opts.map((o) => `<button class="btn btn-soft btn-sm" data-rps="${o}">${o}</button>`).join('')}
    </div>
    <p id="rpsOut"></p>
  `;
  stage.querySelectorAll('[data-rps]').forEach((b) => {
    b.addEventListener('click', () => {
      const u = b.dataset.rps;
      const cpu = opts[Math.floor(Math.random() * 3)];
      let res = 'Empate!';
      if ((u === 'Pedra' && cpu === 'Tesoura') || (u === 'Papel' && cpu === 'Pedra') || (u === 'Tesoura' && cpu === 'Papel')) {
        score++;
        res = 'Você venceu!';
      } else if (u !== cpu) res = 'CPU venceu!';
      stage.querySelector('#rpsScore').textContent = `Vitórias: ${score}`;
      stage.querySelector('#rpsOut').textContent = `Você: ${u} vs CPU: ${cpu} → ${res}`;
    });
  });
}

function gameSnake(stage) {
  stage.innerHTML = `
    <p style="margin-bottom:8px;">Use as setas do teclado. Pontos: <strong id="snkScore">0</strong></p>
    <canvas id="snkCanvas" width="280" height="280" style="background:var(--bg-surface-2); border:1px solid var(--border-strong); border-radius:var(--radius-md);"></canvas>
  `;
  const c = stage.querySelector('#snkCanvas');
  const ctx = c.getContext('2d');
  let snake = [{ x: 7, y: 7 }];
  let dir = { x: 1, y: 0 };
  let food = { x: 10, y: 7 };
  let score = 0;
  const onKey = (e) => {
    if (e.key === 'ArrowUp' && dir.y === 0) dir = { x: 0, y: -1 };
    if (e.key === 'ArrowDown' && dir.y === 0) dir = { x: 0, y: 1 };
    if (e.key === 'ArrowLeft' && dir.x === 0) dir = { x: -1, y: 0 };
    if (e.key === 'ArrowRight' && dir.x === 0) dir = { x: 1, y: 0 };
  };
  window.addEventListener('keydown', onKey);
  const timer = setInterval(() => {
    if (!document.body.contains(c)) { clearInterval(timer); window.removeEventListener('keydown', onKey); return; }
    const head = { x: (snake[0].x + dir.x + 14) % 14, y: (snake[0].y + dir.y + 14) % 14 };
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score++;
      stage.querySelector('#snkScore').textContent = score;
      food = { x: Math.floor(Math.random() * 14), y: Math.floor(Math.random() * 14) };
    } else snake.pop();
    ctx.clearRect(0, 0, 280, 280);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(food.x * 20 + 2, food.y * 20 + 2, 16, 16);
    ctx.fillStyle = '#c084fc';
    snake.forEach((s) => ctx.fillRect(s.x * 20 + 1, s.y * 20 + 1, 18, 18));
  }, 180);
}

function game2048(stage) {
  let grid = Array(16).fill(0);
  const add = () => {
    const emp = grid.map((v, i) => (v === 0 ? i : -1)).filter((x) => x >= 0);
    if (emp.length) grid[emp[Math.floor(Math.random() * emp.length)]] = 2;
  };
  add(); add();
  function slide(row) {
    let arr = row.filter(Boolean);
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] === arr[i + 1]) { arr[i] *= 2; arr[i + 1] = 0; }
    }
    arr = arr.filter(Boolean);
    while (arr.length < 4) arr.push(0);
    return arr;
  }
  function draw() {
    stage.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(4,60px); gap:6px; margin-bottom:10px;">
        ${grid.map((v) => `<div class="memory-card" style="font-size:1rem; font-weight:700;">${v || ''}</div>`).join('')}
      </div>
      <div style="display:flex; gap:6px;">
        <button class="btn btn-soft btn-sm" data-m2="L">←</button>
        <button class="btn btn-soft btn-sm" data-m2="R">→</button>
      </div>
    `;
    stage.querySelectorAll('[data-m2]').forEach((b) => {
      b.addEventListener('click', () => {
        for (let r = 0; r < 4; r++) {
          let row = grid.slice(r * 4, r * 4 + 4);
          if (b.dataset.m2 === 'R') row.reverse();
          row = slide(row);
          if (b.dataset.m2 === 'R') row.reverse();
          grid.splice(r * 4, 4, ...row);
        }
        add(); draw();
      });
    });
  }
  draw();
}

function gameTrivia(stage) {
  const qs = [
    { q: 'Qual planeta é conhecido como Planeta Vermelho?', a: ['Marte', 'Vênus', 'Júpiter'], ok: 0 },
    { q: 'Quantos minutos tem uma hora?', a: ['45', '60', '90'], ok: 1 },
  ];
  let idx = 0, score = 0;
  function draw() {
    if (idx >= qs.length) { stage.innerHTML = `<p class="badge badge-green">Pontuação: ${score}/${qs.length}</p>`; return; }
    const cur = qs[idx];
    stage.innerHTML = `<p style="font-weight:600; margin-bottom:10px;">${cur.q}</p>` +
      cur.a.map((opt, i) => `<button class="btn btn-soft btn-sm" data-tr="${i}" style="margin-right:6px;">${opt}</button>`).join('');
    stage.querySelectorAll('[data-tr]').forEach((b) => b.addEventListener('click', () => {
      if (Number(b.dataset.tr) === cur.ok) score++;
      idx++; draw();
    }));
  }
  draw();
}

function gameMystery(stage) {
  stage.innerHTML = `
    <p style="margin-bottom:10px;">🔎 <strong>O Caso do Diário Desaparecido:</strong> A janela estava trancada por dentro e há pegadas de farinha até a cozinha. Quem pegou o diário?</p>
    <div style="display:flex; gap:8px; flex-wrap:wrap;">
      <button class="btn btn-soft btn-sm" data-mys="0">O Jardineiro</button>
      <button class="btn btn-soft btn-sm" data-mys="1">O Confeiteiro</button>
      <button class="btn btn-soft btn-sm" data-mys="0">O Carteiro</button>
    </div>
    <p id="mysOut" style="margin-top:10px; font-weight:600;"></p>
  `;
  stage.querySelectorAll('[data-mys]').forEach((b) => b.addEventListener('click', () => {
    stage.querySelector('#mysOut').textContent = b.dataset.mys === '1' ? 'Caso resolvido! Era o Confeiteiro! 🕵️✨' : 'Pista errada, tente outro suspeito!';
  }));
}

function gameLifeSim(stage) {
  let energy = 70, joy = 60, day = 1;
  function draw() {
    stage.innerHTML = `
      <p style="margin-bottom:8px;">Dia ${day} • Energia: ${energy}% • Alegria: ${joy}%</p>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-soft btn-sm" id="lsRest">😴 Descansar (+20 Energia)</button>
        <button class="btn btn-soft btn-sm" id="lsFun">🎨 Criar Arte (+20 Alegria, -15 Energia)</button>
      </div>
    `;
    stage.querySelector('#lsRest').addEventListener('click', () => { energy = Math.min(100, energy + 20); day++; draw(); });
    stage.querySelector('#lsFun').addEventListener('click', () => { joy = Math.min(100, joy + 20); energy = Math.max(0, energy - 15); day++; draw(); });
  }
  draw();
}

function gameChoices(stage) {
  stage.innerHTML = `
    <p id="chText" style="margin-bottom:10px;">Você encontra uma porta lilás brilhando no jardim. O que faz?</p>
    <div id="chBtns" style="display:flex; gap:8px;">
      <button class="btn btn-primary btn-sm" id="ch1">Abrir a porta</button>
      <button class="btn btn-soft btn-sm" id="ch2">Bater antes de entrar</button>
    </div>
  `;
  stage.querySelector('#ch1').addEventListener('click', () => {
    stage.querySelector('#chText').textContent = 'Você entra em uma biblioteca flutuante cheia de estrelas! ✨';
    stage.querySelector('#chBtns').innerHTML = '';
  });
  stage.querySelector('#ch2').addEventListener('click', () => {
    stage.querySelector('#chText').textContent = 'Uma coruja gentil abre a porta e te convida para um chá! 🦉🍵';
    stage.querySelector('#chBtns').innerHTML = '';
  });
}

function gameCafe(stage) {
  let coins = 0;
  const orders = ['Latte com Baunilha ☕', 'Chá de Camomila 🍵', 'Bolo de Morango 🍰'];
  let cur = orders[0];
  function draw() {
    stage.innerHTML = `
      <p style="margin-bottom:8px;">Moedas: <strong>${coins}</strong> • Pedido atual: <strong>${cur}</strong></p>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        ${orders.map((o) => `<button class="btn btn-soft btn-sm" data-cf="${o}">Servir ${o}</button>`).join('')}
      </div>
    `;
    stage.querySelectorAll('[data-cf]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.cf === cur) { coins += 10; showToast('+10 moedas! ☕', 'success'); }
      cur = orders[Math.floor(Math.random() * orders.length)];
      draw();
    }));
  }
  draw();
}

function gamePet(stage) {
  let hunger = 80, love = 80;
  function draw() {
    stage.innerHTML = `
      <div style="font-size:2.4rem; margin-bottom:6px;">🐱</div>
      <p style="margin-bottom:10px;">Fome: ${hunger}% • Carinho: ${love}%</p>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-soft btn-sm" id="petFeed">🍓 Alimentar</button>
        <button class="btn btn-soft btn-sm" id="petHug">💖 Fazer carinho</button>
      </div>
    `;
    stage.querySelector('#petFeed').addEventListener('click', () => { hunger = Math.min(100, hunger + 15); draw(); });
    stage.querySelector('#petHug').addEventListener('click', () => { love = Math.min(100, love + 15); draw(); });
  }
  draw();
}

function gameDecor(stage) {
  let wall = '#fde8f3', item = '🛋️ Sofá Pastel';
  function draw() {
    stage.innerHTML = `
      <div style="padding:24px; border-radius:var(--radius-lg); background:${wall}; text-align:center; font-size:1.4rem; margin-bottom:12px;">
        ${item} • 🪴 • 🖼️
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-soft btn-sm" data-dc-w="#fde8f3">Parede Rosa</button>
        <button class="btn btn-soft btn-sm" data-dc-w="#e9f5ff">Parede Azul</button>
        <button class="btn btn-soft btn-sm" data-dc-i="🛏️ Cama Nuvem">Usar Cama</button>
        <button class="btn btn-soft btn-sm" data-dc-i="🛋️ Sofá Pastel">Usar Sofá</button>
      </div>
    `;
    stage.querySelectorAll('[data-dc-w]').forEach((b) => b.addEventListener('click', () => { wall = b.dataset.dcW; draw(); }));
    stage.querySelectorAll('[data-dc-i]').forEach((b) => b.addEventListener('click', () => { item = b.dataset.dcI; draw(); }));
  }
  draw();
}

function gameGarden(stage) {
  let stageNum = 0;
  const icons = ['🌱 Semente', '🌿 Broto', '🌷 Florindo!'];
  function draw() {
    stage.innerHTML = `
      <div style="font-size:1.5rem; margin-bottom:10px;">${icons[stageNum]}</div>
      <button class="btn btn-primary btn-sm" id="waterBtn">${stageNum < 2 ? '💧 Regar planta' : '🌸 Colher e replantar'}</button>
    `;
    stage.querySelector('#waterBtn').addEventListener('click', () => {
      stageNum = (stageNum + 1) % 3;
      draw();
    });
  }
  draw();
}
