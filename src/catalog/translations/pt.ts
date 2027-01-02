import type { GuideTranslations } from './types';

const pt: GuideTranslations = {
  '10000': {
    name: '10 000',
    summary:
      'Jogo de dados de arriscar ou parar: põem-se de lado os dados que pontuam e relançam-se os outros, com o risco de perder tudo. Quando um jogador chega aos 10 000, os outros terminam a ronda.',
    scoringHelp:
      'Cada 1 vale 100, cada 5 vale 50. Três dados iguais valem 100 × o seu valor (três 1: 1 000). Um lançamento sem nenhum dado que pontue faz perder os pontos da vez.',
    variants: 'Muitas mesas acrescentam combinações (sequência, três pares) ou exigem um mínimo para abrir.',
  },
  '2-pommes-3-pains': {
    name: '2 Pommes 3 Pains',
    summary:
      'Anuncia-se em voz alta o total de maçãs e depois de pães visíveis em três montes. O jogo termina quando o baralho de compra fica vazio.',
    scoringHelp: 'Um erro obriga a apanhar as cartas do centro. No fim, conte 1 ponto por carta apanhada: ganha quem tiver menos cartas.',
  },
  '6-qui-prend': {
    name: '6 nimmt!',
    summary:
      'Todos jogam uma carta ao mesmo tempo; as cartas arrumam-se em quatro filas. Quem jogar a sexta carta de uma fila apanha-a. O jogo termina quando alguém passa das 66 cabeças de boi; ganha o total mais baixo.',
    scoringHelp: 'Conte as cabeças de boi das cartas que apanhou durante a ronda: é a sua pontuação da ronda, a somar.',
  },
  '7-wonders-duel': {
    name: '7 Wonders Duel',
    summary:
      '7 Wonders a dois: tiram-se cartas de uma estrutura ao longo de três eras. Pode ganhar-se de imediato por supremacia militar ou científica; caso contrário, contam-se os pontos no fim.',
    scoringHelp:
      'Some: edifícios civis (azuis), científicos (verdes) e comerciais (amarelos), guildas, maravilhas, fichas de progresso, 1 ponto por cada 3 moedas e os pontos da pista militar.',
    variants:
      'Uma vitória militar ou científica termina o jogo de imediato: registe-a ao terminar o jogo. Com a expansão Pantheon: os Grandes Templos substituem as guildas e valem 5, 12 ou 21 pontos por 1, 2 ou 3 templos; Afrodite vale 9 pontos, Astarte 1 por moeda que reste na sua carta. Com a expansão Agora: cada Câmara do Senado que controla vale de 1 a 3 pontos; controlar as seis dá a vitória de imediato.',
  },
  '7-wonders': {
    name: '7 Wonders',
    summary: 'Desenvolve-se a civilização ao longo de três eras escolhendo cartas. Tudo se conta no fim do jogo.',
    scoringHelp:
      'Some sete categorias: maravilha, tesouro (1 ponto por cada 3 moedas), militar (fichas), edifícios civis (azuis), comerciais (amarelos), ciência (verdes: cada tipo de símbolo ao quadrado, mais 7 por cada conjunto dos três símbolos) e guildas (roxas).',
  },
  'aventuriers-du-rail': {
    name: 'Ticket to Ride',
    summary:
      'Tiram-se cartas de comboio para ligar cidades e cumprir os bilhetes de destino. O jogo termina quando um jogador fica quase sem comboios.',
    scoringHelp:
      'Cada rota vale conforme o seu comprimento: 1, 2, 4, 7, 10 ou 15 pontos para 1 a 6 comboios. No fim, um bilhete cumprido soma o seu valor e um bilhete falhado subtrai-o. O caminho contínuo mais longo vale 10.',
    tieBreak:
      'Em caso de empate, ganha quem tiver cumprido mais bilhetes e, depois, quem tiver o caminho mais longo; se o empate continuar, a vitória é partilhada.',
  },
  azul: {
    name: 'Azul',
    summary:
      'Escolhem-se azulejos para decorar a parede. Cada azulejo colocado pontua conforme os vizinhos. O jogo termina no fim da ronda em que um jogador completa uma linha.',
    scoringHelp:
      'Um azulejo isolado vale 1; caso contrário, conte os azulejos ligados na linha e na coluna. Os azulejos caídos no chão custam −1, −1, −2, −2, −2, −3, −3, sem que o total desça abaixo de 0. No fim do jogo: 2 por linha, 7 por coluna, 10 por cor completa.',
    tieBreak: 'Em caso de empate, ganha quem tiver completado mais linhas da sua parede; se o empate continuar, a vitória é partilhada.',
  },
  belote: {
    name: 'Belote',
    summary:
      'Jogo de vazas com 32 cartas, normalmente em duas equipas de dois. Quem escolhe o trunfo tem de fazer mais pontos do que os adversários. Ganha a primeira equipa a chegar aos 1 000 pontos.',
    scoringHelp:
      'Uma mão vale 162 pontos (dix de der incluído), mais 20 pela belote-rebelote. Se quem tomou o trunfo fizer menos do que a defesa, fica «dedans»: a defesa marca os 162 pontos. Capot (todas as vazas): 252 pontos. Em caso de empate 81-81 (litige), a defesa marca os seus pontos e os de quem tomou vão para a equipa que ganhar a mão seguinte. Os anúncios (terça 20, quarta 50, quinta 100, quadras de 100 a 200) contam para superar a defesa.',
    variants:
      'Muitos jogam a 501 pontos em vez de 1 000. Nem todas as mesas jogam com anúncios; as quadras de setes e de oitos não contam. A federação francesa de belote joga a belote clássica sem anúncios.',
  },
  briscola: {
    name: 'Briscola',
    summary:
      'Jogo de vazas italiano, parente da bisca, com 40 cartas, um naipe de trunfo, a briscola, e sem obrigação de assistir. Há 120 pontos no baralho: quem fizer pelo menos 61 ganha a ronda. Ganha o jogo quem chegar primeiro às 3 rondas.',
    scoringHelp:
      'No fim da ronda, conta as tuas vazas: ás 11, três 10, rei 4, cavalo 3, valete 2, as outras 0. Introduz 1 para quem ganha e 0 para os outros; com 60 iguais, ninguém marca.',
    variants:
      'A 4 ou 6, joga-se em duas equipas: ativa «Jogo de equipas» nas definições do jogo. Para um jogo curto, põe o objetivo em 2. Com cartas francesas, a dama substitui o cavalo.',
  },
  burraco: {
    name: 'Burraco',
    summary:
      'Primo italiano da canasta: em equipas, baixam-se cartas do mesmo valor e sequências, e uma combinação de pelo menos sete cartas é um burraco. Quem fica sem cartas pega num pozzetto, uma segunda mão de onze cartas. O jogo termina quando uma equipa passa dos 2 000 pontos; ganha o total mais alto.',
    scoringHelp:
      'Soma as cartas baixadas e tira as que ficaram na mão: joker 30, dois 20, ás 15, do 8 ao rei 10, do 3 ao 7 5. Depois, +200 por burraco limpo, +150 por burraco semilimpo, +100 por burraco em que um joker ou um dois substitui uma carta, +100 para a equipa que fecha, −100 para a que não pegou no seu pozzetto (0 se nenhuma pegou). Uma ronda pode, portanto, ser negativa.',
    variants:
      'Um burraco é semilimpo com sete cartas naturais seguidas e um joker ou um dois na ponta, ou com sete cartas do mesmo valor e um joker ou um dois. Em torneio joga-se um número fixo de rondas, sem objetivo de pontos. A 2, a contagem é a mesma.',
  },
  cabanga: {
    name: 'Cabanga',
    summary:
      'Esvazia-se a mão jogando nos intervalos entre os valores na mesa; abrir um intervalo permite aos outros passarem-lhe cartas. O jogo termina quando um jogador chega a 18.',
    scoringHelp:
      'Cada carta que fica na mão custa 1 ponto (valores 1–3 e 16–18), 2 pontos (4–6 e 13–15) ou 3 pontos (7–12). Ganha o total mais baixo.',
  },
  canasta: {
    name: 'Canasta',
    summary:
      'Jogo de combinações em equipas, com dois baralhos e quatro jokers: baixam-se cartas do mesmo valor, e sete juntas fazem uma canasta. É preciso pelo menos uma para fechar a mão. O jogo termina quando uma equipa chega aos 5 000 pontos; ganha o total mais alto.',
    scoringHelp:
      'Soma as cartas baixadas e tira as que ficaram na mão: joker 50, ás e dois 20, do 8 ao rei 10, as outras 5. Depois, +500 por canasta limpa, +300 por canasta com joker ou dois, +100 para quem fecha (+200 se baixar a mão toda de uma vez) e +100 por cada três vermelho (800 pelos quatro). Uma equipa que não baixou nada tira os seus três vermelhos.',
    variants:
      'A 2 ou 3, cada um joga por si: desativa «Jogo de equipas» nas definições do jogo. A primeira descida tem de valer pelo menos 50 pontos, 90 a partir de um total de 1 500 e 120 a partir de 3 000. A uma equipa com total negativo bastam 15 pontos. A canasta moderna americana conta de outra forma e joga-se a 8 500 pontos.',
  },
  carcassonne: {
    name: 'Carcassonne',
    summary:
      'Colocam-se peças para formar estradas, cidades e mosteiros, e põem-se lá os seguidores. Os pontos marcam-se durante o jogo e no fim, quando as peças acabam.',
    scoringHelp:
      'Estrada completa: 1 ponto por peça. Cidade completa: 2 por peça e 2 por escudo. Mosteiro rodeado: 9. No fim do jogo, os elementos incompletos valem 1 por peça (e por escudo); cada cidade completa dá 3 aos camponeses que dominam o campo.',
  },
  cartographers: {
    name: 'Cartographers',
    summary: 'Desenha-se um mapa ao longo de quatro estações; em cada estação, dois objetivos dão pontos.',
    scoringHelp:
      'No fim de cada estação, pontue os dois objetivos da estação, some as suas moedas e subtraia 1 por cada espaço vazio junto a um monstro. Introduza esse total como a ronda da estação.',
  },
  catan: {
    name: 'Catan',
    summary:
      'Recolhem-se recursos para construir estradas, povoados e cidades. O primeiro a chegar a 10 pontos de vitória durante a sua vez ganha de imediato.',
    scoringHelp:
      'Povoado 1 ponto, cidade 2, estrada mais longa 2, maior exército 2, carta de ponto de vitória 1. Introduza o total de cada um em cada ronda, ou só no fim.',
  },
  'chateau-combo': {
    name: 'Château Combo',
    summary: 'Recrutam-se personagens para construir um castelo de 3 × 3 cartas cujos efeitos se combinam. Tudo se conta no fim.',
    scoringHelp:
      'Cada carta do seu castelo dá os pontos indicados pelo seu efeito (conforme a posição, as vizinhas, os brasões…). Uma carta virada para baixo não vale nada. Some-as todas, mais 1 ponto por cada chave restante.',
  },
  chinchon: {
    name: 'Chinchón',
    summary:
      'Jogo de cartas espanhol: trocam-se as sete cartas uma a uma para formar trios, quadras e sequências, e fecha-se quando restam poucos pontos na mão. O jogo termina quando alguém passa dos 100 pontos; ganha o total mais baixo.',
    scoringHelp:
      'Cada um marca o valor das cartas que não combinou; no baralho espanhol de 40 cartas, o valete vale 8, o cavalo 9 e o rei 10. Quem fecha com as sete cartas combinadas tira 10 pontos: introduz −10. Exceto nesse caso, os outros podem juntar as cartas que sobram às combinações de quem fecha antes de contar.',
    variants:
      'Em muitas mesas, um chinchón, sete cartas seguidas do mesmo naipe, ganha logo o jogo, seja qual for o total. Muitas vezes também, quem passa dos 100 é eliminado e os outros continuam: tira então o objetivo e termina tu o jogo.',
  },
  codenames: {
    name: 'Código Secreto',
    summary: 'Duas equipas: o espião-mestre de cada equipa faz adivinhar as suas palavras com uma só pista de cada vez, sem cair no assassino.',
    scoringHelp: 'O jogo não conta pontos: toque na equipa que ganha a ronda e jogue as rondas que quiser.',
  },
  coinche: {
    name: 'Coinche',
    summary:
      'Belote com licitação, em duas equipas de dois. As equipas anunciam um contrato (de 80 a 180, ou capot); a equipa que o ganha tem de o cumprir. Ganha a primeira equipa a chegar ao total combinado.',
    scoringHelp:
      'Contrato cumprido: a equipa marca o valor do contrato mais os pontos feitos; a defesa marca os seus pontos. Um capot feito, anunciado ou não, vale por defeito só 250; as regras do jogo permitem juntar os pontos feitos. Contrato falhado: a defesa marca 160 mais o valor do contrato. Com coinche, os pontos são dobrados; com surcoinche, quadruplicados. Os anúncios (terça 20, quarta 50, quinta 100, quadras de 100 a 200) ajudam a fazer o contrato, e a equipa também tem de superar a defesa; por defeito, não são dobrados.',
    variants:
      'O objetivo varia conforme as mesas: 1 000, 1 500 ou 2 000 pontos. A contagem também: algumas mesas marcam só o anúncio (sem os pontos feitos), ou contam a coinche de outra forma. Algumas mesas juntam os contratos Sem Trunfo e Tudo Trunfo. Para contar como a federação francesa de belote: contrato com coinche a 160, anúncios multiplicados e para quem ganha, capot a 250 mais o contrato, pontos arredondados à dezena.',
  },
  'crack-list': {
    name: 'Crack List',
    summary:
      'Jogo de categorias com cartas: joga-se uma carta de letra dizendo uma palavra do tema em menos de 20 segundos. O primeiro a esvaziar a mão ganha a ronda.',
    scoringHelp: 'O jogo não conta pontos: introduza 1 ponto para o vencedor de cada ronda.',
    variants: 'As fontes divergem quanto ao fim: 3 rondas (ganha quem vencer mais rondas) ou o primeiro a ganhar 3 rondas.',
  },
  'dame-de-pique': {
    name: 'Copas',
    summary:
      'Jogo de vazas em que se evitam as copas e a dama de espadas. O jogo termina quando alguém chega aos 100 pontos; ganha o total mais baixo.',
    scoringHelp:
      'Cada copa apanhada vale 1 ponto, a dama de espadas 13. Se um jogador apanhar todas as copas e a dama («tirar a lua»), marca 0 e cada um dos outros 26 ou, conforme a mesa, tira 26 ao seu total.',
    variants:
      'Escolhe nas variantes do jogo como conta a lua: +26 para cada um dos outros ou −26 para quem a faz. O sentido da passagem e quando se pode sair a copas variam de mesa para mesa sem mudar a contagem. A 3 ou 5 jogadores tiram-se algumas cartas baixas para dividir o baralho. Algumas mesas tiram 10 pontos a quem apanha o valete de ouros.',
  },
  darts: {
    name: 'Dardos',
    summary:
      'Cada jogador lança três dardos em cada vez ao alvo e tira os seus pontos de uma pontuação inicial, quase sempre 501. Ganha quem chegar primeiro exatamente a 0.',
    scoringHelp:
      'Um setor vale o seu número, o dobro no anel exterior, o triplo no anel do meio. O bull vale 25, o centro 50. O último dardo tem de cair num duplo ou no centro: se a vez descer abaixo de 0, deixar 1 ou chegar a 0 sem um duplo, não conta.',
    variants:
      'Também se joga a partir de 301 ou 701. Algumas mesas pedem para abrir com um duplo, ou deixam fechar com qualquer dardo, ou com um duplo ou um triplo («master»).',
  },
  dekal: {
    name: 'Dékal',
    summary: 'Constrói-se uma grelha de 4 × 4 cartas, deslizando uma carta por vez. Tudo se conta no fim.',
    scoringHelp: 'Todas as cartas vizinhas (lado a lado, não na diagonal) do mesmo valor anulam-se; some as restantes. Ganha o total mais baixo.',
    tieBreak: 'Em caso de empate, ganha quem tiver menos cartas restantes; se o empate continuar, a vitória é partilhada.',
    variants: 'Para um jogo mais longo, jogue rondas seguidas até um jogador chegar a 100.',
  },
  dixit: {
    name: 'Dixit',
    summary:
      'O contador dá uma pista para uma carta ilustrada; os outros propõem uma carta que combine e depois todos votam. O jogo termina quando um jogador chega aos 30 pontos.',
    scoringHelp:
      'Se todos ou ninguém encontrarem a carta do contador: o contador marca 0 e os outros 2. Caso contrário: o contador e quem a encontrou marcam 3. Cada um marca ainda 1 por cada voto recebido na sua carta (exceto o contador).',
  },
  dominion: {
    name: 'Dominion',
    summary:
      'Constrói-se o baralho comprando cartas ao longo do jogo. O jogo termina quando as províncias ou três pilhas se esgotam; tudo se conta no fim.',
    scoringHelp:
      'Conte as cartas de vitória do seu baralho: propriedade 1, ducado 3, província 6. Cada maldição vale −1. Algumas cartas de Reino também dão pontos (jardins…).',
  },
  doppelkopf: {
    name: 'Doppelkopf',
    summary:
      'Jogo de vazas alemão com 48 cartas: os dois jogadores com uma dama de paus jogam juntos, e os outros só o descobrem durante o jogo. Joga-se o número de mãos combinado; ganha o total mais alto.',
    scoringHelp:
      'Os vencedores marcam o valor da mão e os vencidos o mesmo em negativo: a soma dá sempre 0. Conta 1 pelo jogo, mais 1 se ganhar a equipa sem damas de paus, 2 por cada anúncio Re ou Contra (Kontra), 1 por cada patamar que os vencidos falham (90, 60, 30, nenhuma vaza) e 1 por cada patamar anunciado. Os bónus (raposa, Charlie, Doppelkopf) valem 1 cada, exceto num solo. Sozinho contra três, o solista ganha ou perde o triplo.',
    variants:
      'A 5, quem dá as cartas não joga essa mão e marca 0. Em torneio jogam-se 24 mãos, com um solo obrigatório por jogador. Muitas mesas têm regras próprias: combinem-nas antes de começar. As variantes do jogo acrescentam as mãos Bock, que contam a dobrar.',
  },
  'duck-and-cover': {
    name: 'Duck & Cover',
    summary: 'Movem-se os patos chamados para cobrir uma carta ou mergulhar ao lado. Três rondas.',
    scoringHelp:
      'Some os salpicos visíveis (1 a 5) dos seus montes. Se terminar a ronda com um só monte, esse total passa a negativo. Ganha o total mais baixo após 3 rondas.',
    tieBreak: 'Em caso de empate, ganha quem tiver menos cartas visíveis no fim da 3.ª ronda; se o empate continuar, a vitória é partilhada.',
    variants: 'Variantes Competição, Pressão (negativos dobrados na 3.ª ronda) e Cooperativa.',
  },
  'flip-7': {
    name: 'Flip 7',
    summary:
      'Jogo de arriscar ou parar: viram-se cartas uma a uma, mas uma repetida faz perder tudo. O jogo termina no fim da ronda em que alguém chega aos 200 pontos.',
    scoringHelp:
      'Some as suas cartas de número, dobre se tiver o ×2 e depois some os modificadores (+2 a +10). Sete números diferentes: +15 pontos. Uma repetida: 0 na ronda.',
  },
  gwent: {
    name: 'Gwent',
    summary: 'Duelo em três filas com uma mão de dez cartas para o jogo inteiro; passa-se para parar a ronda. Duas rondas ganham o jogo.',
    scoringHelp: 'A ronda vai para quem tiver as cartas jogadas com a maior soma de força: introduza 1 ponto para esse jogador.',
  },
  harmonies: {
    name: 'Harmonies',
    summary:
      'Moldam-se paisagens com fichas coloridas para acolher animais. O jogo termina quando a reserva se esgota ou um tabuleiro está quase cheio; tudo se conta no fim.',
    scoringHelp:
      'Some os pontos das suas paisagens (árvores, montanhas, campos, edifícios, água, conforme a ajuda de jogo) e os das suas cartas de animais.',
    variants:
      'Com a expansão Crescendo: cada Santuário concluído vale 3 pontos por ficha adjacente de uma das suas duas cores; cada cubo de Sussurro, 2 pontos sozinho na sua casa, 5 com um cubo de animal.',
  },
  jungo: {
    name: 'Jungo',
    summary: 'Nunca se reorganiza a mão; bate-se a combinação na mesa com cartas vizinhas na mão. O primeiro a esvaziar a mão ganha a ronda.',
    scoringHelp: 'O jogo não conta pontos: introduza 1 ponto para o vencedor de cada ronda.',
    variants: 'Sem pontos, o primeiro a esvaziar a mão ganha o jogo.',
  },
  kingdomino: {
    name: 'Kingdomino',
    summary: 'Constrói-se um reino de 5 × 5 casas com dominós. Tudo se conta no fim do jogo.',
    scoringHelp:
      'Para cada domínio (casas ligadas do mesmo terreno), multiplique o número de casas pelo número de coroas; um domínio sem coroas vale 0. Some todos os seus domínios.',
    variants: 'Regras avançadas: +10 se o castelo estiver no centro, +5 se o reino estiver completo.',
  },
  klaverjas: {
    name: 'Klaverjas',
    summary:
      'O primo neerlandês da belote, com 32 cartas e duas equipas de dois: quem escolhe o trunfo tem de fazer mais de metade dos pontos. Jogam-se 16 mãos; ganha o total mais alto.',
    scoringHelp:
      'Uma mão vale 162 pontos, 10 deles pela última vaza, mais os anúncios (roem): sequência de três 20, de quatro 50, rei e dama de trunfo 20, quatro cartas iguais 100 (valetes 200 em muitas mesas) e 100 se a equipa que escolheu o trunfo fizer todas as vazas. Se não fizer mais do que a outra, marca 0 e os adversários ficam com tudo, anúncios incluídos.',
    variants:
      'Algumas mesas jogam a 1 500 pontos em vez de 16 mãos: define o objetivo e tira o número de rondas. Quando uma equipa dobra (kraken), quem ganha fica com todos os pontos da mão, a dobrar. Nas variantes do jogo, escolhe se quatro valetes valem 100 ou 200, se o contra também multiplica os anúncios e se um capot da defesa vale 100.',
  },
  'le-baron': {
    name: 'Le Baron',
    summary: 'Jogam-se as cartas em cinco filas; a sexta carta, ou a sexta cabeça da mesma cor, obriga a apanhar a fila. Tudo se conta no fim.',
    scoringHelp: '1 ponto de penalização por cada cabeça de boi apanhada (as cartas Barão valem 6). Ganha o total mais baixo.',
    variants: 'Variante: as cabeças contam como positivas e ganha o total mais alto.',
  },
  'les-cinq-rois': {
    name: 'Les Cinq Rois',
    summary: 'Rummy com cinco naipes: a mão cresce uma carta a cada mão dada (de 3 a 13 cartas) e a carta curinga muda. Onze mãos ao todo.',
    scoringHelp:
      'Quem baixa tudo marca 0. Os outros contam as cartas que lhes restam: de 3 a 10 pelo seu valor, valete 11, dama 12, rei 13, curinga da mão 20, joker 50.',
    variants: 'Jogo rápido: comece numa mão mais avançada.',
  },
  'level-8': {
    name: 'Level 8',
    summary: 'É preciso fazer oito combinações impostas, uma após outra. O primeiro a terminar o nível 8 ganha.',
    scoringHelp: 'A sua pontuação é o seu nível. Em cada ronda: +2 para quem esvazia a mão, +1 para quem baixou a sua combinação, 0 caso contrário.',
  },
  ligretto: {
    name: 'Ligretto',
    summary:
      'Jogo de rapidez: todos jogam ao mesmo tempo cartas para o centro, em sequências da mesma cor. A ronda para quando um jogador esvazia o seu monte Ligretto.',
    scoringHelp: 'Cada carta jogada no centro vale 1 ponto; cada carta que fica no seu monte Ligretto custa 2.',
  },
  'love-letter': {
    name: 'Love Letter',
    summary:
      'Cada um tem só uma carta na mão: compra-se, joga-se uma e eliminam-se os rivais. O último em jogo, ou quem tiver a carta mais alta, ganha a ronda.',
    scoringHelp:
      'O vencedor da ronda recebe uma ficha de favor (introduza 1 ponto). Na edição de 2019, a Espia dá mais uma ficha ao único jogador que a jogou ou descartou.',
    variants: 'Fichas a reunir conforme o número de jogadores: 6 com 2, 5 com 3, 4 com 4, 3 com 5 ou 6.',
  },
  'maudit-mot-dit': {
    name: 'Maudit Mot Dit',
    summary: 'Faz-se adivinhar uma palavra com um número exato de pistas de uma só palavra. Cada um dá pistas duas vezes.',
    scoringHelp:
      'Adivinhada exatamente no número de pistas anunciado: quem adivinha e quem dá as pistas marcam cada um esse número. Adivinhada antes: só quem adivinha marca. No fim do jogo, Azar −1 e Maldição −4.',
  },
  rami: {
    name: 'Rummy',
    summary:
      'Jogo de combinações com dois baralhos: baixam-se trios, quadras e sequências para ser o primeiro a ficar sem cartas, o que termina a ronda. O jogo termina quando alguém chega aos 1 000 pontos; ganha o total mais baixo.',
    scoringHelp: 'Quem ficou sem cartas marca 0. Os outros contam as que lhes restam: do 2 ao 10 o seu valor, as figuras 10, o ás 11, o joker 20.',
    variants:
      'Conforme a mesa, quem ainda não baixou nada marca 100, uma mão baixada toda de uma vez dobra os pontos dos outros, e o joker vale 25 ou 50. O objetivo também varia: muda-o antes do jogo ou fixa um número de rondas.',
  },
  scopa: {
    name: 'Scopa',
    summary:
      'Jogo de cartas italiano: com uma carta da mão apanha-se da mesa uma carta do mesmo valor, ou várias que somem o mesmo. Limpar a mesa de uma vez é uma scopa. O jogo termina quando alguém chega aos 11 pontos; ganha o total mais alto.',
    scoringHelp:
      'Em cada ronda: 1 ponto por scopa, 1 para quem tem mais cartas, 1 para quem tem mais moedas (ou ouros), 1 pelo 7 de moedas e 1 pela melhor primiera. Em caso de empate, ninguém marca o ponto. Primiera: soma a tua melhor carta de cada naipe (7: 21, 6: 18, ás: 16, 5: 15, 4: 14, 3: 13, 2: 12, figura: 10). Para disputar a primiera é preciso ter uma carta de cada naipe. Apanhar as últimas cartas da ronda não é uma scopa.',
    variants:
      'A 4 ou 6, joga-se em duas equipas: ativa «Jogo de equipas» nas definições do jogo. Algumas mesas jogam a 16 ou 21 pontos. Em caso de empate no fim, joga-se mais uma ronda.',
  },
  skat: {
    name: 'Skat',
    summary:
      'O grande jogo de vazas alemão, com 32 cartas: depois do leilão, um jogador sozinho anuncia o seu contrato contra os outros dois. Joga-se o número de mãos combinado; ganha o total mais alto.',
    scoringHelp:
      'Só o declarante marca. Valor do contrato: ouros 9, copas 10, espadas 11, paus 12 ou grand 24, a multiplicar pelo número de matadores (trunfos mais altos seguidos, presentes ou ausentes) mais 1, e outro 1 por cada um: mão, Schneider (30 pontos ou menos para quem perde), capot (Schwarz) e os seus anúncios. Null (não fazer vazas): 23, mão 35, aberto 46, aberto mão 59. Contrato perdido: retira-se o dobro.',
    variants:
      'A 4, quem dá as cartas não joga essa mão e marca 0. Em torneio jogam-se 48 mãos a 4 e 36 a 3. Não há objetivo: fixa o número de rondas antes do jogo ou para quando quiseres. As variantes do jogo acrescentam o contra e os pontos de torneio. Um Ramsch regista-se à mão.',
  },
  sueca: {
    name: 'Sueca',
    summary:
      'O jogo de cartas mais jogado em Portugal, com 40 cartas e duas equipas de dois: é preciso fazer mais de 60 dos 120 pontos do baralho. Ganha a primeira equipa a chegar aos 4 jogos.',
    scoringHelp:
      'Conta as tuas vazas: ás 11, sete 10, rei 4, valete 3, dama 2, as outras 0. A equipa que passa dos 60 marca 1 jogo, 2 a partir de 91 pontos e 4 se fizer todas as vazas. Com 60 iguais, ninguém marca, e a mão seguinte vale mais 1 jogo.',
  },
  triominos: {
    name: 'Triominos',
    summary:
      'Dominó em triângulo: colocam-se as peças de modo que os números dos lados comuns coincidam. A 2 jogadores cada um tira 9 peças; a 3 ou 4, 7 peças. Joga-se muitas vezes várias rondas, até 400 pontos.',
    scoringHelp:
      'Cada peça colocada vale a soma dos seus três números; ponte +40, hexágono +50, duplo hexágono +60, triplo hexágono +70. Cada peça comprada custa 5 pontos, e mais 10 se ao fim de 3 compras ainda não conseguir jogar; com o monte vazio, passa-se sem penalização. Quem esvazia o suporte marca 25 pontos mais os números que ficam nos suportes dos outros; se o jogo bloquear, cada um tira os números das suas peças. Anotem o total de cada um no fim da ronda.',
    variants:
      'A primeira peça e alguns bónus mudam conforme a edição (Classic, Deluxe, família). Sem pontuação alvo, uma só ronda decide quem ganha.',
  },
  'uno-flip': {
    name: 'Uno Flip',
    summary:
      'Uno de duas faces: a carta Flip vira todas as cartas, da face clara para a face escura, muito mais dura. Ganha quem chegar primeiro aos 500 pontos.',
    scoringHelp:
      'O vencedor da ronda marca as cartas que restam aos outros, contadas na face em que a ronda terminou. Face clara: números pelo seu valor, +1 10, Inverter, Saltar e Flip 20, joker 40, joker +2 50. Face escura: +5, Inverter e Flip 20, Saltar todos 30, joker 40, joker compra cor 60.',
    variants:
      'Variante da regra: cada um conta as cartas que lhe restam na mão e, quando alguém chega aos 500 pontos, ganha o total mais baixo (escolhe «Ganha a pontuação mais baixa»).',
  },
  'uno-no-mercy': {
    name: 'Uno No Mercy',
    summary:
      'Uno sem piedade: cartas +6 e +10, penalizações que se acumulam, o 7 para trocar de mão e o 0 para rodar as mãos. Quem tem 25 cartas na mão é eliminado.',
    scoringHelp: 'A regra não conta pontos: ganha a ronda quem fica sem cartas primeiro, ou o último ainda em jogo. Anota 1 ponto por ronda ganha.',
    variants:
      'Algumas mesas contam as cartas que restam aos perdedores, como no Uno. Um jogo mais suave tira a eliminação às 25 cartas. Conforme a edição, joga-se de 2 a 6 ou de 2 a 8.',
  },
  kems: {
    name: 'Kems',
    summary:
      'Jogo de cartas em equipas: cada um tenta juntar quatro cartas do mesmo valor e avisa o parceiro com um sinal secreto combinado antes. O parceiro grita «Kems»; os adversários que viram o sinal gritam «Contra-Kems».',
    scoringHelp:
      'Um Kems ou Contra-Kems certo dá 1 ponto à equipa que o anuncia, um Kems duplo (os dois parceiros têm cada um uma quadra) 2 pontos. Um anúncio errado dá 1 ponto aos adversários.',
    variants:
      'Não há objetivo oficial: 5 pontos servem para um primeiro jogo. A 6 ou 8 joga-se em 3 ou 4 equipas. Variante KEMPS: a equipa que perde uma ronda recebe uma letra, e a primeira a escrever KEMPS perde (escolhe «Ganha a pontuação mais baixa» com o objetivo 5). Algumas mesas dão 2 pontos por um Kems e 4 por um duplo Kems.',
  },
  manille: {
    name: 'Manille',
    summary:
      'Jogo de vazas com 32 cartas em duas equipas de dois, em que o dez, a manille, é a carta mais alta. Cada mão vale 68 pontos; só marca a equipa que faz mais de 34.',
    scoringHelp:
      'Dez 5, ás 4, rei 3, dama 2, valete 1, mais 1 ponto por vaza: 68 por mão. A equipa vencedora marca os pontos acima de 34 (42 contra 26: 8 pontos), dobrados sem trunfo. Com 34-34 a mão não conta.',
    variants:
      'Não há objetivo oficial: definam um antes do jogo nas definições do jogo. A manille joga-se muda, falada ou coinchée; os contratos da coinchée não são tratados pela calculadora. O contra e o recontra ativam-se nas variantes do jogo.',
  },
  'mille-bornes': {
    name: 'Mille Bornes',
    summary:
      'Corrida de carros com cartas: põem-se quilómetros para chegar exatamente aos 1000, trava-se os adversários (stop, furo…) e protegemo-nos com as cartas de proteção. O jogo joga-se em várias mãos, até 5 000 pontos.',
    scoringHelp:
      'Em cada mão: 1 ponto por km, 100 por carta de proteção (+300 pelas quatro) e 300 por coup fourré. O lado que chega aos 1000 km marca mais 400, +300 por ação atrasada (baralho esgotado), +300 por viagem segura (sem carta de 200 km) e +500 por shutout (os adversários não têm km).',
    variants: 'A 4 joga-se muitas vezes em duas equipas de dois, e a 6 em três equipas: ativa «Jogo de equipas» nas definições do jogo.',
  },
  'mille-sabords': {
    name: 'Mille Sabords',
    summary:
      'Jogo de dados de piratas: relança-se enquanto se tiver coragem, mas três caveiras fazem perder tudo. Quando um jogador chega aos 6 000 pontos, os outros jogam uma última vez.',
    scoringHelp:
      'Combinações de faces iguais: 3 = 100, 4 = 200, 5 = 500, 6 = 1 000, 7 = 2 000, 8 = 4 000. Cada diamante e cada moeda vale mais 100. Baú cheio (todos os dados pontuam): +500. A carta tirada altera a vez (pirata ×2, ilha das caveiras…).',
  },
  mito: {
    name: 'Mito',
    summary: 'Jogo de descarte em que a batota é permitida, sob o olhar do Guardião. Jogam-se tantas rondas quantos os jogadores.',
    scoringHelp:
      'Quando um jogador esvazia a mão, os outros contam as suas cartas: 1 ponto por carta cinzenta, 5 por carta de ação, 10 por Mito. Ganha o total mais baixo.',
  },
  moustache: {
    name: 'Moustache',
    summary: 'Jogo de vazas em equipas sorteadas a cada ronda; junta-se uma regra a cada ronda. Quatro rondas, um vencedor individual.',
    scoringHelp:
      'A equipa com mais estrelas ganha a ronda e cada um dos seus membros tira uma ficha Taça: introduza o valor da ficha. Ganha a soma mais alta após 4 rondas.',
  },
  'mouton-mouton': {
    name: 'Mouton-Mouton',
    summary: 'Os parceiros completam a mesma frase ao mesmo tempo e têm de dizer a mesma palavra.',
    scoringHelp:
      'Cada acerto ganha uma carta; pode guardar as cartas em segurança ou continuar, e uma falha faz perder as que não estão guardadas. Introduza as cartas ganhas por equipa.',
    variants: 'Versão rápida: ganha a primeira equipa a chegar às 7 cartas.',
  },
  odin: {
    name: 'Odin',
    summary:
      'Jogo de descarte: joga-se um valor mais alto do que o da mesa e depois recupera-se uma das cartas lá jogadas. O jogo termina no fim da ronda em que um jogador chega a 15.',
    scoringHelp: 'Quem esvazia a mão marca 0; os outros marcam 1 ponto por carta que lhes resta. Ganha o total mais baixo.',
    variants: 'O objetivo pode ser 10, 20 ou mais, ou uma só ronda.',
  },
  papayoo: {
    name: 'Papayoo',
    summary:
      'Jogo de vazas em que se evita apanhar pontos. Um naipe especial, os Payoo, conta pontos, e um 7 sorteado vale muito. Ganha o total mais baixo. O número de rondas decide-se antes de começar.',
    scoringHelp:
      'Cada Payoo apanhado vale o seu valor (1 a 20). O 7 do naipe sorteado para a ronda (o Papayoo) vale 40 pontos. Uma ronda distribui 250 pontos ao todo. Se uma ronda não somar 250, houve um erro na contagem.',
    variants:
      'Um jogo de 4 rondas dura cerca de 30 minutos: define o número de rondas ao iniciar o jogo. A 7 ou 8 jogadores, tiram-se as quatro cartas «1» antes de dar as cartas.',
  },
  'pili-pili': {
    name: 'Pili Pili',
    summary:
      'Jogo de vazas: cada um anuncia quantas vazas vai fazer e depois jogam-se as cartas de 1 a 55. O jogo termina quando um jogador chega a 7 Pilis.',
    scoringHelp: 'Cada vaza de diferença em relação ao anúncio custa 1 Pili. Ganha quem tiver menos Pilis.',
  },
  presages: {
    name: 'Présages',
    summary:
      'Jogo de vazas em equipas com cartas de poder. A ronda vai para a equipa em que um membro termina uma vez com uma só carta; duas rondas ganham o jogo.',
    scoringHelp: 'O jogo não conta pontos: introduza 1 ponto para o vencedor de cada ronda.',
  },
  punto: {
    name: 'Punto',
    summary:
      'Colocam-se cartas ao lado de outra ou sobre uma mais baixa para alinhar as suas. A primeira linha completa ganha a ronda; duas rondas ganham o jogo.',
    scoringHelp: 'O jogo não conta pontos: introduza 1 ponto para o vencedor de cada ronda.',
  },
  babyfoot: {
    name: 'Matraquilhos',
    summary:
      'Dois lados, sozinhos ou a pares, movem as barras de jogadores para meter a bola na baliza adversária. As partidas sucedem-se; a classificação conta as partidas ganhas.',
    scoringHelp:
      'Cada golo vale 1. Ganha a partida o primeiro lado a chegar ao número de golos escolhido: 5 nas competições internacionais, onde é muitas vezes preciso ganhar três sets, muitas vezes 10 ou 11 nos cafés. Nos bares joga-se por vezes com regras da casa, a escolher nas regras da partida: o demi (golo marcado da barra dos médios) pode ficar em suspenso até ao golo seguinte ou ser penalizado, e a gamelle (bola que entra na baliza e volta a sair) tira um ponto à equipa que a sofre.',
  },
  'ping-pong': {
    name: 'Ténis de mesa',
    summary: 'Dois jogadores devolvem a bola por cima da rede. As partidas sucedem-se; a classificação conta as partidas ganhas.',
    scoringHelp:
      'Um jogo ganha-se a 11 pontos com 2 de diferença. O serviço muda a cada 2 pontos, e a cada ponto a partir de 10–10. A partida joga-se a 3, 5 ou 7 jogos.',
  },
  petanque: {
    name: 'Petanca',
    summary:
      'Duas equipas lançam as bolas o mais perto possível do bolim: um contra um, em pares ou em trios. Ganha a primeira equipa a chegar aos 13 pontos.',
    scoringHelp:
      'Em cada jogada só uma equipa pontua: 1 ponto por bola mais perto do bolim do que a melhor bola adversária, 6 no máximo, 3 um contra um. Se o bolim sair de jogo e só uma equipa ainda tiver bolas, marca 1 ponto por bola por jogar; caso contrário, a jogada é nula.',
    variants: 'Alguns torneios jogam-se a 11 pontos; o objetivo ajusta-se no editor do jogo.',
  },
  molkky: {
    name: 'Mölkky',
    summary: 'À vez, lança-se um pau de madeira contra doze pinos numerados. Ganha o primeiro a chegar exatamente aos 50 pontos.',
    scoringHelp:
      'Um só pino caído vale o seu número; vários valem quantos caíram. Passar de 50 faz voltar a 25. Três lançamentos falhados seguidos eliminam o jogador, que volta a 0. Se só restar um jogador, ganha com 50 pontos.',
    variants: 'Algumas mesas mantêm em jogo quem falha três vezes: só volta a 0. Escolhe-se no editor do jogo.',
  },
  palet: {
    name: 'Palet bretão',
    summary:
      'Lançam-se discos de ferro fundido sobre uma tábua, o mais perto possível do mestre, o disco pequeno lançado primeiro. Ganha a primeira equipa a chegar aos 12 pontos.',
    scoringHelp:
      'Em cada jogada só uma equipa pontua: 1 ponto por disco mais perto do mestre do que o melhor disco adversário. Um disco em cima do mestre vence todos os outros. A igual distância, ninguém marca.',
    variants: 'Em competição, as finais jogam-se a 15 pontos; o objetivo ajusta-se no editor do jogo.',
  },
  qwirkle: {
    name: 'Qwirkle',
    summary: 'Colocam-se peças em linhas da mesma cor ou da mesma forma. O jogo termina quando um jogador coloca a sua última peça.',
    scoringHelp:
      'Cada linha formada ou prolongada dá 1 ponto por peça. Uma linha completa de seis peças (um Qwirkle) vale 12. O primeiro a esvaziar a mão marca mais 6 pontos.',
  },
  qwixx: {
    name: 'Qwixx',
    summary:
      'Jogo de dados com folhas: riscam-se números em quatro filas de cores, sempre da esquerda para a direita. O jogo termina após a quarta penalização de um jogador ou quando duas filas ficam fechadas.',
    scoringHelp:
      'Em cada fila, o número de cruzes dá os pontos: 1, 3, 6, 10, 15, 21, 28… (1 cruz = 1, 2 = 3, 3 = 6, etc.). Some as quatro filas e subtraia 5 por cada penalização.',
  },
  rummikub: {
    name: 'Rummikub',
    summary: 'Baixam-se sequências e grupos de peças numeradas, reorganizando o que já está na mesa. O primeiro a baixar tudo ganha a ronda.',
    scoringHelp:
      'Os perdedores marcam em negativo a soma das peças que lhes restam (joker: 30). O vencedor marca a soma dessas penalizações em positivo.',
  },
  scrabble: {
    name: 'Scrabble',
    summary:
      'Formam-se palavras no tabuleiro com as suas letras. Cada palavra pontua conforme as letras e as casas especiais. O jogo termina quando o saco está vazio e alguém colocou todas as letras, ou quando ninguém consegue jogar. Ganha o total mais alto.',
    scoringHelp:
      'Some o valor das letras; as casas de letra e de palavra contam a dobrar ou a triplicar, só na jogada em que se coloca em cima. Conta cada palavra formada ou prolongada, e o joker vale 0 mas aproveita as casas de palavra. Colocar as sete letras de uma vez: +50. No fim, cada um subtrai as letras que lhe restam; quem terminou soma as dos outros, exceto se o jogo acabar bloqueado.',
    variants:
      'No Scrabble Duplicado, todos jogam as mesmas letras e procuram a melhor jogada. As regras de torneio usam a lista oficial de palavras e penalizam contestações injustificadas.',
  },
  'skull-king': {
    name: 'Skull King',
    summary:
      'Jogo de vazas em 10 rondas: na ronda N, cada um recebe N cartas e anuncia quantas vazas vai fazer. É preciso acertar. Ganha o total mais alto.',
    scoringHelp:
      'Anúncio cumprido: 20 pontos por vaza anunciada, mais os bónus (capturas e cartas especiais). Anúncio falhado: −10 por vaza de diferença. Anúncio zero: 10 × número da ronda se for cumprido, caso contrário o mesmo valor em negativo.',
  },
  skyjo: {
    name: 'Skyjo',
    summary:
      'Cada um tenta ter a grelha de cartas mais baixa. Uma ronda termina quando um jogador virou todas as cartas; o jogo, quando alguém chega aos 100 pontos. Ganha o total mais baixo.',
    scoringHelp:
      'No fim da ronda, some as cartas da sua grelha (de −2 a 12). Três cartas iguais numa coluna são descartadas e não contam. Se quem terminou a ronda não for a única pessoa com a pontuação mais baixa, empates incluídos,, a sua pontuação da ronda é dobrada se for positiva.',
  },
  'smile-life': {
    name: 'Smile Life',
    summary: 'Constrói-se a vida em cartas (estudos, profissão, amores, filhos…) enquanto os outros lhe armam ciladas. Tudo se conta no fim.',
    scoringHelp: 'Some os sorrisos indicados nas cartas colocadas à sua frente.',
  },
  'speed-bac': {
    name: 'Speed Bac',
    summary:
      'Jogo de categorias oral e simultâneo: livramo-nos das cartas de letra dizendo uma palavra sobre os temas revelados. O jogo termina quando um jogador chega a 40.',
    scoringHelp: 'Cada relâmpago nas cartas que ficam na mão vale 1 ponto de penalização. Ganha o total mais baixo.',
    variants: 'Versão rápida: 3 cartas por jogador e objetivo 20.',
  },
  splendor: {
    name: 'Splendor',
    summary:
      'Recolhem-se gemas para comprar cartas de desenvolvimento e atrair nobres. Quando um jogador chega aos 15 pontos de prestígio, termina-se a ronda.',
    scoringHelp: 'Some os pontos de prestígio das suas cartas e dos seus nobres (3 cada).',
    tieBreak: 'Em caso de empate, ganha quem tiver comprado menos cartas de desenvolvimento.',
  },
  tarot: {
    name: 'Tarot francês',
    summary:
      'Jogo de vazas com 78 cartas. Em cada mão, um jogador anuncia um contrato e joga contra os outros; tem de fazer um número de pontos que depende dos seus bouts. Joga-se um número de mãos combinado.',
    scoringHelp:
      'Pontos a fazer conforme os bouts: 56 (nenhum), 51 (1), 41 (2), 36 (3). Pontuação do contrato = (25 + diferença) × multiplicador: petite ×1, garde ×2, garde sans ×4, garde contre ×6. Some o petit au bout (10 × multiplicador) e as poignées (20, 30 ou 40). Cada defensor paga esta pontuação a quem tomou, ou recebe-a se o contrato falhar: a soma das pontuações de uma mão dá sempre 0. Chelem: +400 anunciado e feito, +200 não anunciado, −200 anunciado e falhado; se a defesa fizer todas as vazas, cada defensor recebe mais 200. Meio ponto vai sempre para o lado vencedor.',
    variants:
      'A 5, quem toma chama um rei e joga com o seu parceiro secreto, que recebe um terço da parte (quem tomou fica com dois terços). Se o rei chamado estiver no cão, o declarante joga sozinho.',
  },
  'time-s-up': {
    name: 'Time’s Up!',
    summary:
      'Jogo de equipas: faz-se adivinhar personalidades em três rondas, com as mesmas cartas. Descrever livremente, depois uma só palavra, depois mímica.',
    scoringHelp: 'Em cada ronda, cada equipa marca 1 ponto por carta adivinhada.',
  },
  'train-mexicain': {
    name: 'Mexican Train',
    summary:
      'Dominó: cada um prolonga o seu comboio ou o comboio mexicano comum. Uma ronda termina quando um jogador colocou todos os seus dominós; com um jogo duplo-12, jogam-se 13 rondas.',
    scoringHelp:
      'No fim da ronda, cada um conta os pontos dos dominós que lhe restam. Ganha o total mais baixo no fim das 13 rondas. A ronda acaba também quando já ninguém pode jogar.',
    variants: 'Muitos contam o duplo branco como 50 pontos em vez de 0.',
  },
  uno: {
    name: 'Uno',
    summary:
      'Cada um tenta livrar-se das suas cartas seguindo a cor ou o número. O primeiro a ficar sem cartas ganha a ronda. Ganha o primeiro a chegar aos 500 pontos.',
    scoringHelp:
      'O vencedor da ronda marca o valor das cartas que restam aos outros: números pelo seu valor, +2, inverter e passar 20 pontos, muda-cor e +4 50 pontos. Os outros marcam 0. As cartas bónus de algumas edições valem 40 pontos. Se a última carta for um +2 ou +4, o jogador seguinte compra antes da contagem.',
    variants:
      'Variante muito jogada: cada um conta as cartas que lhe restam na mão, e o primeiro a chegar aos 500 pontos perde (defina «Pontuação mais baixa ganha» com o objetivo 500). Muitas famílias também jogam sem pontos.',
  },
  'welcome-to': {
    name: 'Welcome To…',
    summary: 'Jogo de números com folhas: numeram-se as casas de três ruas escolhendo entre combinações comuns. Tudo se conta no fim.',
    scoringHelp:
      'O fundo da folha resume as categorias: planos de urbanização, parques, piscinas, agências de trabalho temporário, urbanizações. Some-as e subtraia as casas «bis» e as licenças recusadas.',
  },
  wingspan: {
    name: 'Wingspan',
    summary: 'Atraem-se aves para as reservas naturais e combinam-se os seus poderes ao longo de quatro rondas. Tudo se conta no fim.',
    scoringHelp:
      'Some: pontos das aves, cartas de bónus, objetivos de fim de ronda, 1 por ovo, 1 por alimento guardado nas cartas, 1 por carta colocada debaixo de uma ave.',
  },
  yams: {
    name: 'Yahtzee',
    summary:
      'Lançam-se cinco dados até três vezes para fazer combinações e depois regista-se o resultado numa casa da folha. Após 13 vezes, ganha o total mais alto.',
    scoringHelp:
      'Secção superior: de uns a seis, contam-se os dados do valor escolhido; 63 pontos ou mais dão um bónus de 35. Secção inferior: trio e quadra (soma dos cinco dados), full house 25, sequência pequena 30, sequência grande 40, Yahtzee 50, sorte (soma dos dados). Em cada vez preenche-se uma casa à escolha, com zero se faltar a combinação; cada casa só se usa uma vez. Cada Yahtzee extra dá 100, se a casa Yahtzee já valer 50.',
    variants:
      'Os valores da secção inferior, o bónus da superior e o bónus por um Yahtzee extra variam de família para família; algumas folhas acrescentam casas (mínimo, máximo…).',
  },
  cascadia: {
    name: 'Cascadia',
    summary: 'Compõe-se uma paisagem com peças e instalam-se animais nela segundo padrões. Cada jogador joga vinte turnos e depois conta-se tudo.',
    scoringHelp:
      'Somem: a pontuação de cada animal (urso, uapiti, salmão, bútio, raposa) segundo a sua carta, a maior área de cada habitat com os bónus de maioria e 1 por cada ficha de natureza que sobrar.',
  },
  everdell: {
    name: 'Everdell',
    summary: 'Constrói-se uma cidade de bichinhos da floresta colocando trabalhadores e jogando cartas, estação após estação. Tudo se conta no fim.',
    scoringHelp:
      'Somem: o valor das cartas da vossa cidade, as fichas de pontos, os bónus das cartas de prosperidade, a viagem e os eventos cumpridos.',
  },
  'terraforming-mars': {
    name: 'Terraforming Mars',
    summary:
      'Cada jogador dirige uma empresa que torna Marte habitável, subindo a temperatura, o oxigénio e os oceanos. Quando os três chegam ao máximo, contam-se os pontos.',
    scoringHelp:
      'Somem: o índice de terraformação, os prémios e os marcos, 1 por zona verde, 1 por zona verde ao lado de cada cidade vossa e os pontos das cartas (algumas retiram).',
  },
};

/** Every catalogue game's name and guide in Portuguese. */
export default pt;
