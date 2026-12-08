/* ==========================================================================
   DreamSpace — Entertainment Datasets
   ========================================================================== */

const ENT_MEDIA_MOVIES = [
  {
    title: 'A Viagem de Chihiro',
    year: 2001,
    genre: 'Animação / Fantasia',
    image: 'https://upload.wikimedia.org/wikipedia/en/d/db/Spirited_Away_Japanese_poster.png',
    synopsis: 'Chihiro entra em um mundo mágico governado por espíritos e precisa trabalhar para salvar seus pais transformados em porcos.',
  },
  {
    title: 'O Fabuloso Destino de Amélie Poulain',
    year: 2001,
    genre: 'Comédia Romântica',
    image: 'https://upload.wikimedia.org/wikipedia/en/5/53/Amelie_poster.jpg',
    synopsis: 'Amélie decide mudar secretamente a vida das pessoas ao seu redor em Paris enquanto descobre o amor.',
  },
  {
    title: 'Questão de Tempo',
    year: 2013,
    genre: 'Romance / Drama',
    image: 'https://upload.wikimedia.org/wikipedia/en/8/88/About_Time_Poster.jpg',
    synopsis: 'Ao descobrir que os homens de sua família podem viajar no tempo, Tim usa o dom para viver cada dia com mais sentido.',
  },
  {
    title: 'Meu Amigo Totoro',
    year: 1988,
    genre: 'Animação / Família',
    image: 'https://upload.wikimedia.org/wikipedia/en/0/02/My_Neighbor_Totoro_-_Tonari_no_Totoro_%28Movie_Poster%29.jpg',
    synopsis: 'Duas irmãs se mudam para o campo e fazem amizade com espíritos gentis da floresta, incluindo o gigante Totoro.',
  },
  {
    title: 'Adoráveis Mulheres',
    year: 2019,
    genre: 'Drama / Época',
    image: 'https://upload.wikimedia.org/wikipedia/en/9/9d/Little_Women_%282019_film%29_poster.jpeg',
    synopsis: 'As quatro irmãs March crescem na Nova Inglaterra pós-Guerra Civil buscando seus próprios caminhos entre arte, família e amor.',
  },
];

const ENT_MEDIA_SERIES = [
  {
    title: 'Anne with an E',
    year: 2017,
    genre: 'Drama / Época',
    image: 'https://upload.wikimedia.org/wikipedia/en/5/51/Anne_with_an_E_season_1.jpg',
    synopsis: 'Uma jovem órfã cheia de imaginação transforma a vida dos irmãos Cuthbert e de toda a cidade de Avonlea.',
  },
  {
    title: 'Gilmore Girls',
    year: 2000,
    genre: 'Comédia / Drama',
    image: 'https://upload.wikimedia.org/wikipedia/en/2/26/Gilmore_Girls_season_1_DVD.jpg',
    synopsis: 'A rotina acolhedora de Lorelai e sua filha Rory em Stars Hollow, repleta de café, livros e diálogos rápidos.',
  },
  {
    title: 'Stranger Things',
    year: 2016,
    genre: 'Ficção Científica / Mistério',
    image: 'https://upload.wikimedia.org/wikipedia/en/7/78/Stranger_Things_season_4.jpg',
    synopsis: 'Em uma pequena cidade nos anos 80, um grupo de amigos enfrenta fenômenos sobrenaturais e uma dimensão paralela.',
  },
  {
    title: 'The Good Place',
    year: 2016,
    genre: 'Comédia / Fantasia',
    image: 'https://upload.wikimedia.org/wikipedia/en/0/05/The_Good_Place_season_1.jpg',
    synopsis: 'Eleanor acorda no pós-vida e percebe que foi enviada para o "Lugar Bom" por engano, tentando aprender a ser uma pessoa melhor.',
  },
];

const ENT_MEDIA_ANIMES = [
  {
    title: 'Frieren: Beyond Journey’s End',
    year: 2023,
    genre: 'Fantasia / Aventura',
    image: 'https://upload.wikimedia.org/wikipedia/en/6/60/Frieren_Beyond_Journey%27s_End.jpg',
    synopsis: 'Após derrotar o Rei Demônio, a elfa maga Frieren inicia uma jornada para compreender melhor os humanos e o valor do tempo.',
  },
  {
    title: 'Violet Evergarden',
    year: 2018,
    genre: 'Drama / Fantasia',
    image: 'https://upload.wikimedia.org/wikipedia/en/b/be/Violet_Evergarden_light_novel_volume_1_cover.jpg',
    synopsis: 'Uma ex-soldado passa a trabalhar escrevendo cartas para outras pessoas enquanto tenta entender o significado da palavra "amar".',
  },
  {
    title: 'Kimi ni Todoke',
    year: 2009,
    genre: 'Romance / Escolar',
    image: 'https://upload.wikimedia.org/wikipedia/en/a/a2/Kimi_ni_Todoke_vol_1.jpg',
    synopsis: 'Sawako, uma garota tímida e mal-interpretada, começa a fazer amizades verdadeiras graças ao popular Kazehaya.',
  },
  {
    title: 'Spy x Family',
    year: 2022,
    genre: 'Comédia / Ação',
    image: 'https://upload.wikimedia.org/wikipedia/en/5/53/Spy_x_Family_vol_1.jpg',
    synopsis: 'Um espião, uma assassina e uma telepata formam uma família falsa cheia de segredos e momentos adoráveis.',
  },
];

const ENT_LIST_RAFFLES = [
  { id: 'musicas', title: 'Sorteador de Músicas', icon: 'music', items: ['Lofi Beats para Relaxar', 'City Pop Japonês', 'Indie Folk Acústico', 'MPB Clássica', 'Pop Nostálgico 2010', 'Trilha Sonora de Studio Ghibli'] },
  { id: 'livros', title: 'Sorteador de Livros', icon: 'book-open', items: ['A Biblioteca da Meia-Noite', 'O Pequeno Príncipe', 'Orgulho e Preconceito', 'Anne de Green Gables', 'Café com Deus Pai', 'Daisy Jones & The Six'] },
  { id: 'comidas', title: 'Sorteador de Comidas', icon: 'utensils', items: ['Lámen quentinho', 'Pizza artesanal', 'Risoto de cogumelos', 'Tacos mexicanos', 'Poke bowl colorido', 'Panquecas salgadas'] },
  { id: 'sobremesas', title: 'Sorteador de Sobremesas', icon: 'cake', items: ['Morangos com chocolate', 'Tiramisu', 'Bolo de cenoura com calda', 'Cheesecake de frutas vermelhas', 'Sorvete de baunilha com cookies', 'Pudim de leite'] },
  { id: 'casa', title: 'Atividades em Casa', icon: 'home', items: ['Spa day com máscara facial', 'Organizar fotos antigas', 'Fazer um chá e ler', 'Maratonar filmes conforto', 'Cozinhar uma receita nova', 'Montar um quebra-cabeça'] },
  { id: 'passeios', title: 'Sorteador de Passeios', icon: 'map-pin', items: ['Piquenique no parque', 'Visitar uma livraria charmosa', 'Ir a um café temático', 'Passeio no jardim botânico', 'Visitar um museu local', 'Ver o pôr do sol em um mirante'] },
  { id: 'casal', title: 'Atividades em Casal', icon: 'heart', items: ['Noite de jogos de tabuleiro', 'Cozinhar juntos uma massa', 'Assistir um filme sob cobertores', 'Fazer uma playlist compartilhada', 'Piquenique na sala', 'Escrever cartas um para o outro'] },
  { id: 'amigos', title: 'Atividades com Amigos', icon: 'users', items: ['Noite de karaokê', 'Amigo secreto criativo', 'Noite de pizzas caseiras', 'Sessão de fotos temáticas', 'Maratona de séries', 'Piquenique ao ar livre'] },
  { id: 'hobbies', title: 'Sorteador de Hobbies', icon: 'palette', items: ['Aquarela', 'Crochê ou tricô', 'Fotografia urbana', 'Jardinagem em vasos', 'Lettering e caligrafia', 'Origami'] },
  { id: 'perguntas', title: 'Sorteador de Perguntas', icon: 'help-circle', items: ['Qual memória da infância te faz sorrir na hora?', 'Se pudesse viver em qualquer época, qual escolheria?', 'Qual livro ou filme mudou sua forma de ver o mundo?', 'O que você faria se tivesse um dia inteiro sem obrigações?', 'Qual habilidade você gostaria de aprender magicamente?'] },
  { id: 'desafios', title: 'Desafios Criativos', icon: 'sparkles', items: ['Desenhe algo usando apenas 3 cores.', 'Escreva um microconto de 4 linhas.', 'Fotografe algo azul que encontre hoje.', 'Crie uma colagem no Mural dos Sonhos.', 'Invente um nome e história para uma nuvem.'] },
  { id: 'nomes', title: 'Sorteador de Nomes', icon: 'tag', items: ['Luna', 'Aurora', 'Mateo', 'Clara', 'Theo', 'Maya', 'Oliver', 'Íris', 'Noah', 'Chloe'] },
  { id: 'presentes', title: 'Ideias para Presentes', icon: 'gift', items: ['Caneca personalizada + chá especial', 'Vela aromática artesanal', 'Livro com dedicatória escrita à mão', 'Kit de papelaria fofa', 'Álbum de fotos impressas', 'Plantinha em vaso pintado'] },
  { id: 'historias', title: 'Gerador de Histórias', icon: 'feather', items: ['Uma confeiteira descobre que seus doces realizam pequenos desejos.', 'Um gato viajante envia cartões-postais de cidades que nunca existiram.', 'Duas pessoas trocam de diário por engano em um trem chuvoso.', 'Uma livraria só abre às quintas-feiras durante a lua cheia.'] },
  { id: 'fotos', title: 'Ideias para Fotografias', icon: 'camera', items: ['Reflexo em uma poça d’água', 'Luz do entardecer entrando pela janela', 'Detalhes de flores com fundo desfocado', 'Xícara de café com livro aberto', 'Silhueta contra o céu pastel'] },
  { id: 'projetos', title: 'Ideias para Projetos', icon: 'folder-kanban', items: ['Criar um diário de gratidão ilustrado', 'Montar um álbum digital de viagens', 'Fazer um planner semanal personalizado', 'Criar uma coleção de receitas ilustradas', 'Organizar um clube do livro com amigos'] },
  { id: 'tedio', title: 'Para Quando Estiver Entediado', icon: 'zap', items: ['Jogue uma partida do Jogo da Memória ou 2048!', 'Aprenda 5 palavras em um novo idioma.', 'Desenhe um personagem no Espaço Criativo.', 'Ouça uma música nova e feche os olhos por 3 minutos.', 'Reorganize os ícones da sua tela inicial.'] },
];
