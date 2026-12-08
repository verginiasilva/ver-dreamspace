/* ==========================================================================
   DreamSpace — Central de Quizzes (15 Quizzes)
   ========================================================================== */

let activeQuizId = null;

const QUIZZES_DATA = [
  // Personalidade (Entretenimento, sem diagnósticos psicológicos)
  {
    id: 'season',
    type: 'personality',
    title: 'Qual estação do ano combina com você?',
    icon: '🌸',
    questions: [
      { q: 'Qual bebida você prefere?', opts: [{ t: 'Chá gelado de frutas', k: 'A' }, { t: 'Chocolate quente', k: 'B' }, { t: 'Limonada refrescante', k: 'C' }] },
      { q: 'Qual paisagem te traz mais paz?', opts: [{ t: 'Campos floridos', k: 'A' }, { t: 'Folhas douradas no chão', k: 'B' }, { t: 'Praia ensolarada', k: 'C' }] },
    ],
    results: {
      A: '🌸 Primavera — Você é leve, criativa e cheia de novos começos!',
      B: '🍂 Outono — Você ama aconchego, livros e momentos calmos.',
      C: '☀️ Verão — Você irradia energia, alegria e espontaneidade!',
    },
  },
  {
    id: 'animal',
    type: 'personality',
    title: 'Qual animal representa sua personalidade?',
    icon: '🦊',
    questions: [
      { q: 'Em um grupo, você costuma ser:', opts: [{ t: 'Observadora e curiosa', k: 'A' }, { t: 'Carinhosa e leal', k: 'B' }, { t: 'Livre e sonhadora', k: 'C' }] },
      { q: 'Seu horário favorito do dia:', opts: [{ t: 'Madrugada tranquila', k: 'A' }, { t: 'Tarde ensolarada', k: 'B' }, { t: 'Amanhecer', k: 'C' }] },
    ],
    results: {
      A: '🐱 Gato — Independente, intuitiva e cheia de charme.',
      B: '🐶 Cachorro — Leal, acolhedora e ótima companhia.',
      C: '🦋 Borboleta — Criativa, livre e em constante transformação.',
    },
  },
  {
    id: 'fantasy',
    type: 'personality',
    title: 'Qual universo de fantasia combina com você?',
    icon: '🏰',
    questions: [
      { q: 'Onde você moraria?', opts: [{ t: 'Torre cheia de livros mágicos', k: 'A' }, { t: 'Casa na árvore na floresta', k: 'B' }] },
      { q: 'Seu companheiro de jornada:', opts: [{ t: 'Uma coruja sábia', k: 'A' }, { t: 'Um espírito da floresta', k: 'B' }] },
    ],
    results: {
      A: '🪄 Academia de Magia — Você ama conhecimento e mistérios.',
      B: '🌿 Reino Élfico — Você valoriza natureza, arte e harmonia.',
    },
  },
  {
    id: 'power',
    type: 'personality',
    title: 'Qual seria seu poder mágico?',
    icon: '✨',
    questions: [
      { q: 'O que você faria primeiro com magia?', opts: [{ t: 'Voar sobre as nuvens', k: 'A' }, { t: 'Fazer flores crescerem instantaneamente', k: 'B' }] },
    ],
    results: {
      A: '☁️ Controle do Vento — Liberdade e leveza em cada passo.',
      B: '🌷 Magia da Natureza — Criação, cura e beleza.',
    },
  },
  {
    id: 'hobby',
    type: 'personality',
    title: 'Qual hobby combina com você?',
    icon: '🎨',
    questions: [
      { q: 'Você prefere criar com:', opts: [{ t: 'Cores e pincéis', k: 'A' }, { t: 'Palavras e histórias', k: 'B' }] },
    ],
    results: {
      A: '🎨 Aquarela — Expressão visual suave e relaxante.',
      B: '✍️ Escrita Criativa — Mundos inteiros na ponta dos dedos.',
    },
  },
  {
    id: 'travel',
    type: 'personality',
    title: 'Qual destino de viagem combina com você?',
    icon: '✈️',
    questions: [
      { q: 'Férias ideais significam:', opts: [{ t: 'Cafés charmosos e museus', k: 'A' }, { t: 'Templos antigos e cerejeiras', k: 'B' }] },
    ],
    results: {
      A: '🇫🇷 Paris, França — Arte, charme e passeios tranquilos.',
      B: '🇯🇵 Kyoto, Japão — Tradição, beleza e serenidade.',
    },
  },
  {
    id: 'fictional',
    type: 'personality',
    title: 'Qual personagem fictício combina com você?',
    icon: '📖',
    questions: [
      { q: 'Sua maior qualidade:', opts: [{ t: 'Imaginação sem limites', k: 'A' }, { t: 'Empatia e gentileza', k: 'B' }] },
    ],
    results: {
      A: '👒 Anne Shirley — Sonhadora, intensa e apaixonada pela vida.',
      B: '🌸 Chihiro — Corajosa, gentil e resiliente.',
    },
  },

  // Conhecimento
  {
    id: 'general',
    type: 'knowledge',
    title: 'Conhecimentos Gerais',
    icon: '🌍',
    questions: [
      { q: 'Qual é o maior oceano da Terra?', a: ['Atlântico', 'Pacífico', 'Índico'], ok: 1 },
      { q: 'Quantos continentes existem?', a: ['5', '6', '7'], ok: 1 },
    ],
  },
  {
    id: 'movies',
    type: 'knowledge',
    title: 'Quiz de Filmes e Séries',
    icon: '🎬',
    questions: [
      { q: 'Qual estúdio criou "A Viagem de Chihiro"?', a: ['Pixar', 'Studio Ghibli', 'DreamWorks'], ok: 1 },
      { q: 'Em "Stranger Things", qual é o nome da cidade?', a: ['Hawkins', 'Stars Hollow', 'Riverdale'], ok: 0 },
    ],
  },
  {
    id: 'animals',
    type: 'knowledge',
    title: 'Quiz de Animais',
    icon: '🐾',
    questions: [
      { q: 'Qual é o mamífero mais rápido do mundo?', a: ['Guepardo', 'Leão', 'Cavalo'], ok: 0 },
      { q: 'Quantos corações tem um polvo?', a: ['1', '2', '3'], ok: 2 },
    ],
  },
  {
    id: 'geography',
    type: 'knowledge',
    title: 'Quiz de Geografia',
    icon: '🗺️',
    questions: [
      { q: 'Qual é a capital do Japão?', a: ['Kyoto', 'Osaka', 'Tóquio'], ok: 2 },
      { q: 'Em qual continente fica o Egito?', a: ['África', 'Ásia', 'Europa'], ok: 0 },
    ],
  },
  {
    id: 'history',
    type: 'knowledge',
    title: 'Quiz de História',
    icon: '🏛️',
    questions: [
      { q: 'Em que ano o homem pisou na Lua?', a: ['1965', '1969', '1972'], ok: 1 },
      { q: 'Quem pintou a Mona Lisa?', a: ['Michelangelo', 'Leonardo da Vinci', 'Raphael'], ok: 1 },
    ],
  },
  {
    id: 'tech',
    type: 'knowledge',
    title: 'Quiz de Tecnologia',
    icon: '💻',
    questions: [
      { q: 'O que significa HTML?', a: ['HyperText Markup Language', 'High Tech Modern Language', 'Home Tool Markup'], ok: 0 },
      { q: 'Qual empresa criou o TypeScript?', a: ['Google', 'Microsoft', 'Meta'], ok: 1 },
    ],
  },
  {
    id: 'logic',
    type: 'knowledge',
    title: 'Quiz de Lógica',
    icon: '🧩',
    questions: [
      { q: 'Qual número completa a sequência: 2, 4, 8, 16, ...?', a: ['24', '30', '32'], ok: 2 },
      { q: 'Se todos os gatos miam e Luna é uma gata, então:', a: ['Luna mia', 'Luna late', 'Não é possível saber'], ok: 0 },
    ],
  },
  {
    id: 'programming',
    type: 'knowledge',
    title: 'Quiz de Programação',
    icon: '⚡',
    questions: [
      { q: 'Em JavaScript, qual palavra-chave declara uma constante?', a: ['var', 'let', 'const'], ok: 2 },
      { q: 'Qual método adiciona um item ao final de um array em JS?', a: ['push()', 'pop()', 'shift()'], ok: 0 },
    ],
  },
];

function renderQuizzesTab(target) {
  if (!activeQuizId) {
    target.innerHTML = `
      <p style="font-size:0.86rem; color:var(--text-muted); margin-bottom:14px;">
        ✨ Os quizzes de personalidade são apenas para entretenimento, sem diagnósticos psicológicos.
      </p>
      <div class="grid-3">
        ${QUIZZES_DATA.map(
          (q) => `
          <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
            <div>
              <span class="badge ${q.type === 'personality' ? 'badge-pink' : 'badge-blue'}" style="margin-bottom:8px;">
                ${q.type === 'personality' ? 'Personalidade' : 'Conhecimento'}
              </span>
              <h3 style="font-size:1.02rem;">${q.icon} ${q.title}</h3>
            </div>
            <button class="btn btn-primary btn-sm" data-open-quiz="${q.id}">Iniciar Quiz</button>
          </div>
        `
        ).join('')}
      </div>
    `;
    target.querySelectorAll('[data-open-quiz]').forEach((b) => {
      b.addEventListener('click', () => {
        activeQuizId = b.dataset.openQuiz;
        renderQuizzesTab(target);
      });
    });
    return;
  }

  const quiz = QUIZZES_DATA.find((q) => q.id === activeQuizId);
  let step = 0;
  let score = 0;
  const counts = {};

  function drawQuestion() {
    if (step >= quiz.questions.length) {
      let resultHtml = '';
      if (quiz.type === 'personality') {
        const topKey = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || Object.keys(quiz.results)[0];
        resultHtml = `<p style="font-size:1.1rem; font-weight:600;">${quiz.results[topKey]}</p>`;
      } else {
        resultHtml = `<p style="font-size:1.2rem; font-weight:700;">Você acertou ${score} de ${quiz.questions.length} perguntas! 🎉</p>`;
      }
      target.innerHTML = `
        <div class="card" style="max-width:620px;">
          <div class="card-header">
            <div class="card-title">${quiz.icon} Resultado: ${quiz.title}</div>
          </div>
          <div style="padding:18px; border-radius:var(--radius-md); background:var(--lilac-soft); margin-bottom:16px;">
            ${resultHtml}
          </div>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-primary btn-sm" id="redoQuizBtn">Refazer Quiz</button>
            <button class="btn btn-soft btn-sm" id="backQuizBtn">← Voltar</button>
          </div>
        </div>
      `;
      target.querySelector('#redoQuizBtn').addEventListener('click', () => { step = 0; score = 0; drawQuestion(); });
      target.querySelector('#backQuizBtn').addEventListener('click', () => { activeQuizId = null; renderQuizzesTab(target); });
      return;
    }

    const cur = quiz.questions[step];
    const pct = Math.round(((step + 1) / quiz.questions.length) * 100);
    target.innerHTML = `
      <div class="card" style="max-width:620px;">
        <div class="card-header">
          <div class="card-title">${quiz.icon} ${quiz.title}</div>
          <button class="btn btn-soft btn-sm" id="backQuizBtn">← Voltar</button>
        </div>
        <div class="progress-track" style="margin-bottom:14px;">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
        <p style="font-weight:600; margin-bottom:12px;">${step + 1}. ${cur.q}</p>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${
            quiz.type === 'personality'
              ? cur.opts.map((o) => `<button class="btn btn-soft" style="justify-content:flex-start;" data-qopt="${o.k}">${o.t}</button>`).join('')
              : cur.a.map((opt, i) => `<button class="btn btn-soft" style="justify-content:flex-start;" data-qopt="${i}">${opt}</button>`).join('')
          }
        </div>
      </div>
    `;
    target.querySelector('#backQuizBtn').addEventListener('click', () => { activeQuizId = null; renderQuizzesTab(target); });
    target.querySelectorAll('[data-qopt]').forEach((b) => {
      b.addEventListener('click', () => {
        if (quiz.type === 'personality') {
          counts[b.dataset.qopt] = (counts[b.dataset.qopt] || 0) + 1;
        } else if (Number(b.dataset.qopt) === cur.ok) {
          score++;
        }
        step++;
        drawQuestion();
      });
    });
  }
  drawQuestion();
}
