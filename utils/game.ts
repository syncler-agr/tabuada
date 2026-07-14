import type { Questao, Tabuada, TabuadaEscolhida } from '@/types';

/** Tabuadas oferecidas no menu. */
export const TABUADAS: readonly Tabuada[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Questões por rodada. */
export const TOTAL_QUESTOES = 10;

/** Alternativas por questão: 1 correta + 3 erradas. */
export const TOTAL_ALTERNATIVAS = 4;

const MULTIPLICADOR_MIN = 1;
const MULTIPLICADOR_MAX = 10;

function inteiroAleatorio(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** Devolve uma cópia embaralhada (Fisher-Yates), sem alterar a lista original. */
export function embaralhar<T>(itens: readonly T[]): T[] {
  const copia = [...itens];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = inteiroAleatorio(0, i);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/** Sorteia uma tabuada de 1 a 10 (usado pelo modo misto). */
export function sortearTabuada(): Tabuada {
  return TABUADAS[inteiroAleatorio(0, TABUADAS.length - 1)];
}

/** Resolve qual tabuada usar nesta questão: a fixa ou uma sorteada, no modo misto. */
export function resolverTabuada(escolhida: TabuadaEscolhida): Tabuada {
  return escolhida === 'misto' ? sortearTabuada() : escolhida;
}

/**
 * Monta as 4 alternativas de "a × b": a correta e 3 erradas plausíveis
 * (vizinhas do resultado, como se a criança tivesse errado a conta por pouco).
 * Todas positivas, únicas e em ordem embaralhada.
 */
export function gerarAlternativas(a: number, b: number): number[] {
  const correta = a * b;

  const candidatas = [
    a * (b + 1),
    a * (b - 1),
    (a + 1) * b,
    (a - 1) * b,
    correta + a,
    correta - b,
    correta + 1,
    correta - 1,
    correta + 2,
  ];

  const erradas: number[] = [];
  const cabe = (valor: number) => valor > 0 && valor !== correta && !erradas.includes(valor);

  for (const candidata of embaralhar(candidatas)) {
    if (erradas.length === TOTAL_ALTERNATIVAS - 1) break;
    if (cabe(candidata)) erradas.push(candidata);
  }

  // Rede de segurança para os casos pobres em candidatas (ex.: 1 × 1):
  // completa com os inteiros positivos mais próximos da resposta.
  for (let distancia = 1; erradas.length < TOTAL_ALTERNATIVAS - 1; distancia++) {
    for (const valor of [correta - distancia, correta + distancia]) {
      if (erradas.length < TOTAL_ALTERNATIVAS - 1 && cabe(valor)) erradas.push(valor);
    }
  }

  return embaralhar([correta, ...erradas]);
}

/** Gera uma questão da tabuada escolhida. */
export function gerarQuestao(escolhida: TabuadaEscolhida): Questao {
  const a = resolverTabuada(escolhida);
  const b = inteiroAleatorio(MULTIPLICADOR_MIN, MULTIPLICADOR_MAX);
  return { a, b, resposta: a * b, alternativas: gerarAlternativas(a, b) };
}

/**
 * Gera a rodada inteira, evitando repetir a mesma conta enquanto houver
 * combinações novas disponíveis.
 */
export function gerarRodada(escolhida: TabuadaEscolhida): Questao[] {
  const questoes: Questao[] = [];
  const usadas = new Set<string>();
  const MAX_TENTATIVAS = 20;

  while (questoes.length < TOTAL_QUESTOES) {
    let questao = gerarQuestao(escolhida);

    for (let tentativa = 0; usadas.has(`${questao.a}x${questao.b}`) && tentativa < MAX_TENTATIVAS; tentativa++) {
      questao = gerarQuestao(escolhida);
    }

    usadas.add(`${questao.a}x${questao.b}`);
    questoes.push(questao);
  }

  return questoes;
}

function ehTabuada(valor: number): valor is Tabuada {
  return TABUADAS.some((tabuada) => tabuada === valor);
}

/** Lê o param de rota (sempre string) e valida se é uma tabuada ou o modo misto. */
export function interpretarTabuada(param: string | string[] | undefined): TabuadaEscolhida | null {
  const bruto = Array.isArray(param) ? param[0] : param;
  if (bruto === undefined) return null;
  if (bruto === 'misto') return 'misto';

  const numero = Number(bruto);
  return Number.isInteger(numero) && ehTabuada(numero) ? numero : null;
}

/** Lê um param numérico de rota, garantindo que é inteiro dentro do intervalo. */
export function interpretarInteiro(
  param: string | string[] | undefined,
  min: number,
  max: number
): number | null {
  const bruto = Array.isArray(param) ? param[0] : param;
  if (bruto === undefined || bruto.trim() === '') return null;

  const numero = Number(bruto);
  return Number.isInteger(numero) && numero >= min && numero <= max ? numero : null;
}

/** Rótulo da tabuada para exibição. */
export function rotularTabuada(escolhida: TabuadaEscolhida): string {
  return escolhida === 'misto' ? 'Modo Misto' : `Tabuada do ${escolhida}`;
}

/** Porcentagem de acertos, arredondada. */
export function calcularPorcentagem(acertos: number, total: number): number {
  return total === 0 ? 0 : Math.round((acertos / total) * 100);
}

/** Mensagem de incentivo conforme o desempenho. */
export function mensagemDesempenho(porcentagem: number): string {
  if (porcentagem === 100) return 'Perfeito! Você acertou tudo!';
  if (porcentagem >= 80) return 'Muito bem! Você mandou super bem!';
  if (porcentagem >= 60) return 'Boa! Está quase lá, continue treinando.';
  if (porcentagem >= 40) return 'Você está aprendendo. Bora tentar de novo!';
  return 'Treine mais um pouquinho, você consegue!';
}

/** Emoji que acompanha a mensagem de desempenho. */
export function emojiDesempenho(porcentagem: number): string {
  if (porcentagem === 100) return '🏆';
  if (porcentagem >= 80) return '🎉';
  if (porcentagem >= 60) return '👍';
  if (porcentagem >= 40) return '💪';
  return '📚';
}
