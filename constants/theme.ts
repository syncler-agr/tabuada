/**
 * Tema escuro do jogo da tabuada.
 * Cores fortes e contrastadas, cantos bem arredondados e espaçamento generoso,
 * já que o app é usado por crianças (alvos de toque grandes).
 */

export const Cores = {
  fundo: '#10131A',
  superficie: '#1B2030',
  superficieClara: '#252C40',
  borda: '#2C3348',
  texto: '#F2F5FF',
  textoSuave: '#9AA3BC',
  primaria: '#6C8CFF',
  primariaEscura: '#3F58B8',
  acerto: '#2ECC71',
  acertoEscuro: '#1E7F47',
  erro: '#FF5C5C',
  erroEscuro: '#A33232',
  destaque: '#FFC857',
} as const;

export const Espacos = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const Raios = {
  sm: 8,
  md: 16,
  lg: 24,
  pilula: 999,
} as const;

export const Fontes = {
  legenda: 13,
  corpo: 16,
  subtitulo: 20,
  titulo: 34,
  alternativa: 30,
  questao: 44,
  numeroGrande: 64,
} as const;
