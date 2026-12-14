/**
 * Pixel art desenhada em texto. Cada caractere é um pixel e mapeia para uma
 * cor da PALETTE; '.' é transparente.
 *
 * Os desenhos contêm apenas o preenchimento. O contorno é gerado
 * automaticamente pelo PixelSprite: cada pixel vazio vizinho a um pixel
 * preenchido recebe uma versão escura da cor vizinha (selective outline),
 * o que deixa a arte limpa e consistente.
 *
 * Plantas: 16x16, luz vindo de cima/esquerda (H = brilho, g = sombra).
 */
export type Sprite = string[];

export const PALETTE: Record<string, string> = {
  // folhas
  H: '#b5cf7a', // brilho
  G: '#7fa452', // folha
  g: '#4f7a3c', // sombra
  // terra / madeira
  B: '#a9785a',
  b: '#7a503b',
  // planta murcha
  T: '#c2ab84',
  t: '#8f7656',
  // amarelos e laranjas
  Y: '#f6d36b',
  y: '#d9a441',
  O: '#e99556',
  o: '#bf6a38',
  // vermelhos
  R: '#dc6458',
  r: '#a8423f',
  // rosas (rosy brown)
  P: '#eab0b0',
  p: '#d3868c',
  // lavanda
  U: '#d8c8f2',
  V: '#a48bd8',
  v: '#7860b0',
  // melancia
  L: '#b9d98a',
  M: '#5f9a48',
  m: '#3b6e35',
  // água / regador (midnight green)
  C: '#7cc6d6',
  c: '#2f8a9c',
  // claros
  W: '#ffffff',
  E: '#F7F4D5',
  // pedra
  S: '#cfc8a8',
  s: '#a39d80',
  // saquinho de sementes (cores trocadas por planta)
  X: '#d9574f',
  x: '#a03a3a',
  Z: '#ec8a7e',
  e: '#ddd4a8', // papel sombreado
  w: '#fdf9e6', // janela do saquinho
  D: '#24463a', // pássaros distantes
  Q: '#dcebea', // sombra das nuvens
  // céu
  K: '#fff2b0', // brilho do sol
  N: '#f6f1cf', // lua
  n: '#d7d1aa',
};

// ============ estágios compartilhados ============

export const SEED: Sprite = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '.......Yy.......',
  '......BBBB......',
  '.....BBBBBB.....',
  '....bBBBBBBb....',
  '...bbbbbbbbbb...',
];

export const SPROUT: Sprite = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..HHH......HHH..',
  '.HHGGH....HGGHH.',
  '.HGGGGH..HGGGGH.',
  '..gGGGGHHGGGGg..',
  '....gggGGggg....',
  '.......Gg.......',
  '.......Gg.......',
];

export const SEEDLING: Sprite = [
  '................',
  '................',
  '................',
  '................',
  '......HHH.......',
  '.....HGGGH......',
  '......GGgg......',
  '...HH..Gg..HH...',
  '..HGGH.Gg.HGGH..',
  '.HGGGGHGgHGGGGg.',
  '.gGGGGGGgGGGGgg.',
  '...gggg.Gg.ggg..',
  '.......Gg.......',
  '.......Gg.......',
  '.......Gg.......',
  '.......Gg.......',
];

export const DEAD: Sprite = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '........tt......',
  '.......tTTt.....',
  '.......t..Tt....',
  '.......t...t....',
  '......tT........',
  '..tt..tT..ttt...',
  '.tTTt.tT.tTTTt..',
  '..tt..tT..ttt...',
  '....ttTTtt......',
];

// ============ GIRASSOL (mente) ============

export const GIRASSOL_YOUNG: Sprite = [
  '................',
  '................',
  '......yYYy......',
  '.....yGGGGy.....',
  '.....GgGGgG.....',
  '......gGGg......',
  '.......Gg.......',
  '..HHH..Gg.......',
  '.HGGGH.Gg.......',
  '.gGGGGGGg..HHH..',
  '..gggg.GgGHGGGH.',
  '.......GgGGGGGg.',
  '.......Gg.gggg..',
  '.......Gg.......',
  '.......Gg.......',
  '.......Gg.......',
];

export const GIRASSOL_ADULT: Sprite = [
  '................',
  '.....YYYYYY.....',
  '...YYyYYYYyYY...',
  '..YYybbbbbbyYY..',
  '.YYybBBbbBBbyYY.',
  '.YyybBbBBbBbyyY.',
  '.YYybBBbbBBbyYY.',
  '..YYybbbbbbyYY..',
  '...YYyYYYYyYY...',
  '.....YYGgYY.....',
  '..HHH..Gg.......',
  '.HGGGH.Gg..HHH..',
  '.gGGGGgGgHGGGGH.',
  '..ggggGGggGGGGg.',
  '.......Gg..ggg..',
  '.......Gg.......',
];

// ============ TOMATEIRO (alimentação) ============

export const TOMATE_YOUNG: Sprite = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '.....HHHHHH.....',
  '....HGGYGGGH....',
  '...HGGYyYGgGH...',
  '...gGGGYGGGGg...',
  '..HGgGGGGgGYGH..',
  '..gGGGgGGGYyYg..',
  '...ggGGGGGGYgg..',
  '.....ggGGgg.....',
  '.......Gg.......',
  '.......Gg.......',
  '.......Gg.......',
];

export const TOMATE_ADULT: Sprite = [
  '................',
  '......HHHH......',
  '....HHGGGGHH....',
  '...HGGGgGGGGH...',
  '..HGGgGGGGGgGH..',
  '..RRGGGGgGGGGH..',
  '.RWRRGgGGGGgGGH.',
  '.RRRrGGGGGGRRGg.',
  '..rrGGgGGGRWRRg.',
  '..gGGGGGGGRRRr..',
  '...gGRRGGgGrr...',
  '...gRWRRGGGg....',
  '....RRRrGgg.....',
  '.....rr.Gg......',
  '.......Gg.......',
  '.......Gg.......',
];

// ============ CENOURA (exercício) ============

export const CENOURA_YOUNG: Sprite = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '....H..HH..H....',
  '...HGH.GG.HGH...',
  '...HGG.Gg.GGH...',
  '....GGHGgHGG....',
  '.HH..GGGgGG..HH.',
  '.HGGHGGGgGGHGGH.',
  '..gggGGGgGGggg..',
  '.....ggGgg......',
  '......OOOo......',
  '......oOOo......',
];

export const CENOURA_ADULT: Sprite = [
  '................',
  '...H...HH...H...',
  '..HGH.HGGH.HGH..',
  '..HGH..GG..HGH..',
  '...GGH.Gg.HGG...',
  '.HH.GGHGgHGG.HH.',
  '.HGG.GGGgGG.GGH.',
  '..gGGGGGgGGGGg..',
  '....ggGGgGgg....',
  '.....gGGgGg.....',
  '.....OOOOOO.....',
  '....OOEOOOOo....',
  '....OEOOOoOo....',
  '.....OOOoOo.....',
  '.....oOoOoo.....',
  '......oOOo......',
];

// ============ LAVANDA (sono) ============

export const LAVANDA_YOUNG: Sprite = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...U....U...U...',
  '...V....V...V...',
  '...G....G...G...',
  '...GH..HGH.HG...',
  '..HGGH.GGG.GGH..',
  '.HGGGGHGgGHGGGH.',
  '.gGGgGGGgGGGgGg.',
  '..ggGGgGGgGGgg..',
  '....ggGGGGgg....',
  '......gGGg......',
];

export const LAVANDA_ADULT: Sprite = [
  '.......UU.......',
  '..UU...UV...UU..',
  '..VV..UVVv..UV..',
  '.UVv...Vv..UVVv.',
  '..VV..UVVv...Vv.',
  '.UVv...Vv...UVv.',
  '..Vv..UVVv...Vv.',
  '..G....Vv....G..',
  '..G..H.Gg.H..G..',
  '..GHHG.Gg.GHHG..',
  '.HGGGGHGgHGGGGH.',
  '.gGGgGGGgGGgGGg.',
  '..ggGGgGGgGGgg..',
  '....ggGGGGgg....',
  '......gGGg......',
  '.......Gg.......',
];

// ============ MELANCIA (água) ============

export const MELANCIA_YOUNG: Sprite = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..HHH......HHH..',
  '.HGGGH....HGGGH.',
  '.HGGGGH..HGGGGH.',
  '..gGGGGHHGGGGg..',
  '....ggGGGGgg.Y..',
  '......LMML..YyY.',
  '.....MLMMLM..Y..',
  '.....mLMMLm.....',
  '......mmmm......',
];

export const MELANCIA_ADULT: Sprite = [
  '................',
  '................',
  '................',
  '..HH........HH..',
  '.HGGH..GG..HGGH.',
  '.gGGGHHGgHHGGGg.',
  '..ggg..Gg..ggg..',
  '....LMMLLMML....',
  '..MLLMMLLMMLLM..',
  '.mWLLMMLLMMLLMm.',
  '.mMLLMMLLMMLLMm.',
  '.mMLLMMLLMMLLMm.',
  '.mMLLMMLLMMLLMm.',
  '..mLLMMLLMMLLm..',
  '....mmmmmmmm....',
  '................',
];

// ============ MORANGO (personalizado) ============

export const MORANGO_YOUNG: Sprite = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '......WWW.......',
  '..HH..WYW..HH...',
  '.HGGH..W..HGGH..',
  '.HGGGH.G.HGGGH..',
  '..gGGGHGHGGGg...',
  '.HHggGGGGGgg.HH.',
  '.HGGGgGGGgGGGGH.',
  '..ggggGGGgggg...',
  '......gGGg......',
];

export const MORANGO_ADULT: Sprite = [
  '................',
  '................',
  '...WWW..........',
  '..WWYWW.........',
  '...WWW..HHH.....',
  '....G..HGGGH....',
  '..HHGHHGGGGGH...',
  '.HGGGGGGgGGGGH..',
  '.gGGgGGGGGgGGg..',
  '..GgGgGGGGgGgG..',
  '.RRRRgGGGgRRRR..',
  '.RYRRggGggRYRR..',
  '.RRYr.GGG.RRYr..',
  '..rr.RRRRr.rr...',
  '.....RYRYr......',
  '......rRr.......',
];

// ============ ABÓBORA (personalizado) ============

export const ABOBORA_YOUNG: Sprite = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...HH.....HH....',
  '..HGGH...HGGH...',
  '.HGGGGH.HGGGGH..',
  '.gGGGGGHGGGGGg..',
  '..ggGGGGGGGgg.Y.',
  '....gggGggg..YyY',
  '.GGg...Gg..gGGY.',
  '..gGGGGGGGGGg...',
];

export const ABOBORA_ADULT: Sprite = [
  '................',
  '................',
  '................',
  '.......bB.......',
  '..HH...bG..HH...',
  '.HGGH..Gg.HGGGH.',
  '.gGGGHOOOOHGGGg.',
  '..ggOoOOOOoOgg..',
  '..OOOoOOOOoOOO..',
  '.OEOOoOOOOoOOOo.',
  '.OEOOoOOOOoOOOo.',
  '.OOOOoOOOOoOOOo.',
  '.oOOOoOOOOoOOoo.',
  '..ooOoOOOOoOoo..',
  '...oooooooooo...',
  '................',
];

// ============ TULIPA (personalizado) ============

export const TULIPA_YOUNG: Sprite = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '.......PP.......',
  '......HGGH......',
  '.......Gg.......',
  '...H...Gg...H...',
  '..HG...Gg..HG...',
  '..HGG..Gg.HGG...',
  '...gGG.GgGGg....',
  '....gGGGgGg.....',
  '.....ggGgg......',
  '.......Gg.......',
];

export const TULIPA_ADULT: Sprite = [
  '................',
  '......P..P......',
  '......PPPP......',
  '......PEPp......',
  '.......Pp..P..P.',
  '.P..P..Gg..PPPP.',
  '.PPPP..Gg..PEPp.',
  '.PEPp..Gg...Pp..',
  '..Pp...Gg...Gg..',
  '..Gg...Gg...Gg..',
  '..Gg.H.Gg.H.Gg..',
  '.HGgGH.GgGH.GgH.',
  '.gGgGGHGgGGHGgG.',
  '..gGgGGGgGGGgg..',
  '...ggGGGgGGgg...',
  '.....ggGgg......',
];

// ============ objetos e cenário ============

/** Regador virado para a esquerda (o bico fica à esquerda). */
export const WATERING_CAN: Sprite = [
  '................',
  '.......cccc.....',
  '......c....c....',
  '......c....c....',
  'C.....CCCCCCc...',
  'CC...CEECCCCCc..',
  '.CC..CECCCCCCc..',
  '..CCCCCCCCCCCc..',
  '....cCCCCCCCcc..',
  '.....cCCCCCCc...',
  '.....cccccccc...',
];

export const DROP: Sprite = ['.C.', 'CEC', 'CCc', '.c.'];

export const SUN: Sprite = [
  '...KYYYK...',
  '..YYYYYYY..',
  '.KYYYYYYYK.',
  'YYYYYYYYYYy',
  'YYYYYYYYYYy',
  'YYYYYYYYYyy',
  '.KYYYYYYyK.',
  '..YYYYyyy..',
  '...KyyyK...',
];

export const MOON: Sprite = [
  '..NNNN..',
  '.NNNNn..',
  'NNNNn...',
  'NNNn....',
  'NNNn....',
  'NNNNn...',
  '.NNNNn..',
  '..NNNN..',
];

export const CLOUD: Sprite = [
  '....WWW.......',
  '..WWWWWWW.WW..',
  '.WWWWWWWWWWWW.',
  'WWWWWWWWWWWWWW',
  '.EEEEEEEEEEEE.',
];

export const FLOWER_WHITE: Sprite = ['.W.', 'WYW', '.W.'];
export const FLOWER_PINK: Sprite = ['.P.', 'PYP', '.P.'];
export const FLOWER_BLUE: Sprite = ['.C.', 'CYC', '.C.'];
export const STONE: Sprite = ['.SSs.', 'SSSss', '.sss.'];
export const TUFT: Sprite = ['g...g', 'g.g.g', '.ggg.'];
export const BUSH: Sprite = [
  '..HHHH..',
  '.HGGGGg.',
  'HGGGgGGg',
  'GGgGGGgg',
  '.gggggg.',
];

/** Ícones pequenos da barra de abas. */
export const ICON_CAN: Sprite = [
  '....ccc..',
  '...c...c.',
  'C..CCCCCc',
  'CCCCECCCc',
  '..cCCCCc.',
  '...cccc..',
];
export const ICON_SPROUT: Sprite = [
  '.HH...HH.',
  'HGGH.HGGH',
  '.gGGHGGg.',
  '...gGg...',
  '....G....',
  '..BBBBB..',
];
export const LOGO_FLOWER: Sprite = [
  '..P.P..',
  '.PPpPP.',
  'PpYYYpP',
  '.PYyYP.',
  'PpYYYpP',
  '.PPpPP.',
  '..PGP..',
  '...G...',
  '.HGGgg.',
];

// ============ vida na horta ============

export const BIRD: Sprite = ['D...D', '.D.D.'];

export const SPARKLE: Sprite = ['..K..', '..Y..', 'KYWYK', '..Y..', '..K..'];

export const FIREFLY: Sprite = ['.K.', 'KYK', '.K.'];

export const TREE: Sprite = [
  '..HHG..',
  '.HGGGg.',
  'HGGGGGg',
  'GGgGGgg',
  '.gGggg.',
  '...b...',
  '...b...',
];

/** Flor genérica: 'X' é a cor das pétalas. */
export const FLOWER: Sprite = ['.X.', 'XYX', '.X.'];

export const MUSHROOM: Sprite = ['.RR.', 'RWRR', '.EE.', '.EE.'];

export const SCARECROW: Sprite = [
  '......bBb.....',
  '.....bBBBb....',
  '...bbbbbbbbb..',
  '.....EEEEE....',
  '.....EbEbE....',
  '.....EEEEE....',
  '.....EErrE....',
  'Y.CCCCCCCCCC.Y',
  'YYCcCCCCCCcCYY',
  '....CCcCCC....',
  '....CcCCcC....',
  '....CCCcCC....',
  '.....YyyY.....',
  '......BB......',
  '......BB......',
  '......Bb......',
  '......Bb......',
  '.....bBBb.....',
];

/**
 * Saquinho de sementes 26x32, gerado por código. A janela (18x18) recebe o
 * desenho da planta; X/x/Z são trocados pela cor de cada planta.
 */
export const PACKET: Sprite = (() => {
  const W = 26;
  const H = 32;
  const cell = (x: number, y: number): string => {
    if (y === 0) return x % 4 === 1 || x % 4 === 2 ? 'E' : '.';
    if (y === 1) return 'E';
    if (y === 2) return 'e';
    if (y === H - 1) return 'x';
    if (x >= 3 && x <= 22 && y >= 4 && y <= 23) {
      if (x === 3 || x === 22 || y === 4 || y === 23) return 'E';
      if (y >= 21) return 'B';
      return 'w';
    }
    if (y >= 25 && y <= 28 && x >= 2 && x <= 23) {
      if (y === 26 && x >= 4 && x <= 21 && x % 4 !== 3) return 'x';
      if (y === 27 && x >= 4 && x <= 13) return 'x';
      return 'E';
    }
    if (x <= 1) return 'Z';
    if (x >= W - 2) return 'x';
    return 'X';
  };
  return Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => cell(x, y)).join(''));
})();
/** Posição (em pixels da sprite, já contando o contorno) da janela do saquinho. */
export const PACKET_WINDOW = { x: 5, y: 6 };

// ============ cenário detalhado ============

/** Nuvem fofa sombreada (desenhar sem contorno). */
export const CLOUD_PUFFY: Sprite = [
  '......WWWW..........',
  '....WWWWWWWW..WWW...',
  '..WWWWWWWWWWWWWWWWW.',
  '.WWWWWWWWWWWWWWWWWWW',
  'WWWWWWWWWWWWWWWWWWWW',
  'QWWWWWWWWWWWWWWWWWWQ',
  '.QQQWWWWWWWWWWWQQQQ.',
  '...QQQQQQQQQQQQQ....',
];

export const PINE: Sprite = [
  '....g....',
  '...gGg...',
  '...GHG...',
  '..gGHGg..',
  '..GGHGG..',
  '.gGGHGGg.',
  '...gGg...',
  '..gGHGg..',
  '.gGGHGGg.',
  '.GGGHGGG.',
  'gGGGHGGGg',
  'ggggBgggg',
  '....b....',
  '....b....',
];

/** Casinha nas colinas: 'C' são as janelas (acendem à noite). */
export const COTTAGE: Sprite = [
  '............ss....',
  '........RR..ss....',
  '.......RrrR.ss....',
  '......RrrrrRss....',
  '.....RrrrrrrR.....',
  '....RrrrrrrrrR....',
  '...RrrrrrrrrrrR...',
  '..RRRRRRRRRRRRRR..',
  '...EEEEEEEEEEEE...',
  '...ECCEEEEEECCE...',
  '...ECCEEbbEECCE...',
  '...EbbEEbBEEbbE...',
  '...EEEEEbbEEEEE...',
  '...EEEEEbbEEEEE...',
  '...eeeeebbeeeee...',
  '..ssssssssssssss..',
];

/** Macieira grande. */
export const BIG_TREE: Sprite = [
  '.....HHHHHH.....',
  '...HHGGGGGGHH...',
  '..HGGGGHGGGGGg..',
  '.HGGHGGGGGRGGGg.',
  '.GGGGGGGGGgGGGg.',
  'HGGGGGGGGGGGGGgg',
  'GGGHGGRGGGGGGggg',
  'GGGGGGGgGGGGGggg',
  '.gGGGRGGGGGGggg.',
  '.ggGGGgGGGGgggg.',
  '..gggggggggggg..',
  '....gg.Bb.gg....',
  '.......Bb.......',
  '.......Bb.......',
  '.......Bb.......',
  '......BBbb......',
  '.....bB..Bb.....',
];

export const BERRY_BUSH: Sprite = [
  '...HHHH...',
  '.HHGGGGHH.',
  'HGGRGGGRGg',
  'GGGGGRGGgg',
  '.gGGGGGgg.',
  '..gggggg..',
];

/** Lago com borda de pedras. */
export const POND: Sprite = [
  '.....SSSSSSSSSSSSSS.....',
  '...SSCCCCCCCCCCCCCCSS...',
  '..SCCCWWCCCCCCCCCCCCCS..',
  '.SCCCCCCCCCCCCCCCCCCCCS.',
  'sCCCCCCCCCCCWWWCCCCCCCCs',
  'sCCcCCCCCCCCCCCCCCCCcCCs',
  '.sccCCCCCCCCCCCCCCCCccs.',
  '..sccccCCCCCCCCCCccccs..',
  '...sssccccccccccccsss...',
  '.....ssssssssssssss.....',
];

export const LILY: Sprite = ['.GG.', 'GGHG', 'gGG.'];

/** Estaca da cerca com ponta. */
export const FENCE_POST: Sprite = [
  '..EE..',
  '.EEEE.',
  'EEEEEe',
  'EEEEEe',
  'EEEEEe',
  'EEEEEe',
  'EEEEEe',
  'EEEEEe',
  'EEEEEe',
  'EEEEEe',
  'EEEEEe',
  'eeeeee',
];

/** Ícone da paleta de cores (botão de temas). */
export const ICON_PALETTE: Sprite = [
  '..BBBBB..',
  '.BRBBYBB.',
  'BBBBBB...',
  'BGBBBB...',
  'BBBBBBBB.',
  '.BBCBBBB.',
  '..BBBBB..',
];

// ============ fazendinha vista de cima ============

/** Moita de capim alto (cores trocadas pelo tema). */
export const TALL_GRASS: Sprite = [
  '..H....H...',
  '.HG...HG.H.',
  '.GG..HGG.G.',
  'HGG.HGgG.GH',
  'GGgHGGgGHGG',
  'gGgGGgggGgg',
  '.ggggggggg.',
];

/** Coelhinho sentado ('E' é a cor do pelo). */
export const BUNNY: Sprite = [
  '.....EE..',
  '.....EP..',
  '....EEEE.',
  '....EbEEP',
  '.EEEEEEE.',
  'WEEEEEEe.',
  '.ee...ee.',
];

/** Galinha virada para a direita ('W' é a cor das penas). */
export const CHICKEN: Sprite = [
  '......RR..',
  '.....RWW..',
  '.....WWbO.',
  'WW..WWWW..',
  'WWWWWWWWW.',
  'eWWWWWWWe.',
  '.eWWWWWWe.',
  '..eeeeee..',
  '...O..O...',
];

export const CHICK: Sprite = ['..YY..', '.YYbO.', 'YYYYY.', '.yYYy.', '..O.O.'];

/** Caixote com legumes colhidos. */
export const CRATE: Sprite = [
  '..OOR.RRGG..',
  '.OOoRRRrGGg.',
  'bBBBBBBBBBBb',
  'bBBBBBBBBBBb',
  'bbbbbbbbbbbb',
  'bBBBBBBBBBBb',
  'bBBBBBBBBBBb',
  'bbbbbbbbbbbb',
];

export const CHEST: Sprite = [
  '.bbbbbbbbbb.',
  'sBBBBBBBBBBs',
  'sBBBBBBBBBBs',
  'bbbbbYYbbbbb',
  'sBBBBYyBBBBs',
  'sBBBBBBBBBBs',
  'sBBBBBBBBBBs',
  'bbbbbbbbbbbb',
];

// ============ geradores (árvores, arbustos e lago no tamanho certo) ============

/** Pseudoaleatório determinístico por célula, para texturas estáveis. */
const cellHash = (x: number, y: number, s: number) => ((x * 73856093) ^ (y * 19349663) ^ (s * 83492791)) >>> 0;

/**
 * Copa arredondada com luz vindo de cima/esquerda, tufos de folhas e frutos
 * opcionais, mais tronco. Tudo em células do mesmo tamanho das outras sprites.
 */
export function makeTree(w: number, h: number, trunkH: number, fruit: boolean, seed = 1): Sprite {
  const rows: string[] = [];
  const cx = (w - 1) / 2;
  const cy = (h - 1) / 2;
  for (let y = 0; y < h + trunkH; y++) {
    let row = '';
    for (let x = 0; x < w; x++) {
      const dx = (x - cx) / (w / 2);
      const dy = (y - cy) / (h / 2);
      const angle = Math.atan2(dy, dx);
      const radius = 1 + 0.07 * Math.sin(angle * 7 + seed) + 0.04 * Math.sin(angle * 13);
      const inCanopy = y < h && dx * dx + dy * dy <= radius * radius * 0.98;
      if (inCanopy) {
        const light = dx * 0.55 + dy * 0.85;
        const hsh = cellHash(x, y, seed);
        let c = light < -0.45 ? 'H' : light > 0.45 ? 'g' : 'G';
        if (c === 'G' && hsh % 14 === 0) c = light < 0 ? 'H' : 'g';
        if (c === 'H' && hsh % 11 === 0) c = 'G';
        if (fruit && c !== 'g' && hsh % 23 === 0 && Math.abs(dx) < 0.75 && dy > -0.7) c = 'R';
        row += c;
      } else if (y >= h - 2 && Math.abs(x - cx) <= 1.5) {
        // tronco
        const last = y === h + trunkH - 1;
        row += last ? 'b' : x <= cx ? 'B' : 'b';
      } else if (y === h + trunkH - 1 && Math.abs(x - cx) <= 3 && Math.abs(x - cx) > 1.5) {
        row += 'b'; // raízes
      } else {
        row += '.';
      }
    }
    rows.push(row);
  }
  return rows;
}

/** Lago oval com borda de pedras e reflexos. */
export function makePond(w: number, h: number): Sprite {
  const rows: string[] = [];
  const cx = (w - 1) / 2;
  const cy = (h - 1) / 2;
  for (let y = 0; y < h; y++) {
    let row = '';
    for (let x = 0; x < w; x++) {
      const d = ((x - cx) / (w / 2)) ** 2 + ((y - cy) / (h / 2)) ** 2;
      if (d > 1) row += '.';
      else if (d > 0.72) row += y > cy ? 's' : 'S';
      else if (y > cy + h * 0.18) row += 'c';
      else if ((y === Math.round(cy - 1) && x > cx - 6 && x < cx - 2) || (y === Math.round(cy + 1) && x > cx + 3 && x < cx + 6)) row += 'W';
      else row += 'C';
    }
    rows.push(row);
  }
  return rows;
}

export const TREE_BIG = makeTree(28, 24, 6, true, 3);
export const TREE_SMALL = makeTree(20, 17, 5, false, 7);
export const BUSH_ROUND = makeTree(12, 8, 0, true, 5);
export const POND_BIG = makePond(34, 14);

/** Fardo de feno. */
export const HAY: Sprite = [
  '.YYYYYYYY.',
  'YyYYyYYyYY',
  'YYYYYYYYYY',
  'yYYyYYyYYy',
  'YYYYYYYYYY',
  'yyyyyyyyyy',
];

/** Lampião de jardim ('Y' acende à noite). */
export const LANTERN: Sprite = [
  '.bbb.',
  'bYYYb',
  'bYKYb',
  'bYYYb',
  '.bbb.',
  '..b..',
  '..b..',
  '..b..',
  '..b..',
  '..b..',
  '.bbb.',
  'bbbbb',
];

/** Estaca da cerca vista de cima (B = madeira, b = sombra). */
export const POST: Sprite = ['BB', 'BB', 'BB', 'bb'];

// ============ logo "bloomie" ============

/**
 * Letras do logo numa grade regular: traço de 2 pixels (na vertical e na
 * horizontal), altura de x de 7 linhas e hastes de 11. 'G' é o preenchimento.
 */
const LOGO_GLYPHS: Record<string, string[]> = {
  b: ['GG.....', 'GG.....', 'GG.....', 'GG.....', 'GGGGGG.', 'GGGGGGG', 'GG...GG', 'GG...GG', 'GG...GG', 'GGGGGGG', 'GGGGGG.'],
  l: ['GG', 'GG', 'GG', 'GG', 'GG', 'GG', 'GG', 'GG', 'GG', 'GG', 'GG'],
  o: ['.......', '.......', '.......', '.......', '.GGGGG.', 'GGGGGGG', 'GG...GG', 'GG...GG', 'GG...GG', 'GGGGGGG', '.GGGGG.'],
  m: ['............', '............', '............', '............', 'GGGGGGGGGGG.', 'GGGGGGGGGGGG', 'GG...GG...GG', 'GG...GG...GG', 'GG...GG...GG', 'GG...GG...GG', 'GG...GG...GG'],
  i: ['..', '..', '..', '..', 'GG', 'GG', 'GG', 'GG', 'GG', 'GG', 'GG'],
  e: ['.......', '.......', '.......', '.......', '.GGGGG.', 'GGGGGGG', 'GG...GG', 'GGGGGGG', 'GG.....', 'GGGGGGG', '.GGGGG.'],
};

/** Tulipa que faz o pingo do "i" (6 colunas, centrada sobre o i). */
const LOGO_TULIP = ['P.PP.P', 'PPPPPp', 'PPPPpp', '.PPpp.'];

export const LOGO: Sprite = (() => {
  const word = 'bloomie';
  const rows = Array.from({ length: 11 }, () => '');
  let iCol = 0;
  [...word].forEach((ch, idx) => {
    if (ch === 'i') iCol = rows[0].length;
    LOGO_GLYPHS[ch].forEach((line, y) => (rows[y] += line + (idx < word.length - 1 ? '..' : '')));
  });
  const grid = rows.map((r) => [...r]);
  // Tulipa sobre o "i"
  LOGO_TULIP.forEach((line, y) =>
    [...line].forEach((c, x) => {
      if (c !== '.') grid[y][iCol - 2 + x] = c;
    }),
  );
  // Miolos fechados (b, o, e): preenchidos com a cor do contorno.
  const H = grid.length;
  const W = grid[0].length;
  const outside = grid.map((r) => r.map(() => false));
  const stack: [number, number][] = [];
  for (let x = 0; x < W; x++) stack.push([0, x], [H - 1, x]);
  for (let y = 0; y < H; y++) stack.push([y, 0], [y, W - 1]);
  while (stack.length) {
    const [y, x] = stack.pop()!;
    if (y < 0 || x < 0 || y >= H || x >= W || outside[y][x] || grid[y][x] !== '.') continue;
    outside[y][x] = true;
    stack.push([y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]);
  }
  grid.forEach((r, y) => r.forEach((c, x) => {
    if (c === '.' && !outside[y][x]) grid[y][x] = 'q';
  }));
  // Volume: brilho na borda de cima de cada traço, sombra na de baixo.
  const shaded = grid.map((r, y) =>
    r.map((c, x) => {
      if (c !== 'G') return c;
      // Brilho só na borda de cima "de fora" e sombra só na de baixo:
      // o miolo das letras fica liso.
      const isLetter = (yy: number) => 'GHg'.includes(grid[yy][x]);
      let topEdge = true;
      for (let yy = 0; yy < y; yy++) if (isLetter(yy)) topEdge = false;
      let bottomEdge = true;
      for (let yy = y + 1; yy < grid.length; yy++) if (isLetter(yy)) bottomEdge = false;
      if (topEdge) return 'H';
      if (bottomEdge && y >= 9) return 'g';
      return c;
    }),
  );
  return shaded.map((r) => r.join(''));
})();

/** Cores do logo (verde da marca + tulipa rosa). */
export const LOGO_COLORS = { G: '#58a83a', H: '#8fd25a', g: '#3c8430', P: '#f39ab4', p: '#d7708f', q: '#285f2c' };

// ============ ícones do topo (silhuetas de uma cor só) ============

/** Godê em silhueta: os buraquinhos são onde ficariam as tintas. */
export const ICON_PALETTE_SIL: Sprite = [
  '..BBBBB..',
  '.B.BB.BB.',
  'BBBBBB...',
  'B.BBBB...',
  'BBBBBBBB.',
  '.BB.BBBB.',
  '..BBBBB..',
];

export const ICON_HELP: Sprite = [
  '.BBB.',
  'BB.BB',
  '...BB',
  '..BB.',
  '..B..',
  '.....',
  '..B..',
];

// ============ ícones dos tipos de hábito (no lugar dos emojis) ============

/** Gota com o formato da referência: contorno embutido (d), preenchimento (M) e brilho (W). */
export const ICON_WATER: Sprite = [
  '...d...',
  '..dMd..',
  '..dMd..',
  '.dWMMd.',
  '.dWMMd.',
  'dMMMMMd',
  'dMMMMMd',
  'dMMMMMd',
  '.dMMMd.',
  '..ddd..',
];

export const ICON_DUMBBELL: Sprite = [
  '.HS.....HS.',
  '.HS.....HS.',
  'SHS.....HSS',
  'SHSSSSSSHSS',
  'SHS.....HSS',
  '.HS.....HS.',
  '.ss.....ss.',
];

export const ICON_APPLE: Sprite = [
  '...b...',
  '..bGG..',
  '.RRbRR.',
  'RWRRRRr',
  'RRRRRRr',
  'RRRRRrr',
  '.RRrrr.',
];

export const ICON_MOON: Sprite = [
  '..YYY..',
  '.YYy.K.',
  'YYy.KYK',
  'YYy..K.',
  'YYy....',
  '.YYy...',
  '..YYY..',
];

export const ICON_LOTUS: Sprite = [
  '....P....',
  '...PPP...',
  '.P.PpP.P.',
  'PPpPpPpPP',
  '.PPPPPPP.',
  'GGGgGgGGG',
];

export const ICON_SPARKLE: Sprite = [
  '...Y...',
  '...Y...',
  '..YKY..',
  'YYKWKYY',
  '..YKY..',
  '...Y...',
  '...Y...',
];

/** Marcadores dos últimos 7 dias (cor trocada pelo tema). */
export const MARK_CHECK: Sprite = ['....EE', '...EE.', 'EE.EE.', '.EEE..', '..E...'];
export const MARK_X: Sprite = ['E...E', '.E.E.', '..E..', '.E.E.', 'E...E'];
